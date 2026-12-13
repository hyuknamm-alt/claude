#!/usr/bin/env python3
"""클로드, GPT(코덱스 CLI), 제미나이(제미나이 CLI) 3자 시안 오케스트레이터.

구독 계정으로 로그인한 각 CLI를 비대화형으로 불러
1) 병렬 초안 2) 익명 교차 검토 3) 규칙 검사 4) 순위와 비교 페이지 생성까지 한다.

사용
  python3 shared/orchestrator/orchestrate.py check
  python3 shared/orchestrator/orchestrate.py draft --type carousel \
      --brief <brief.md> --out <폴더> [--context CLAUDE.md ...] [--per-model 2] [--models claude,codex,gemini]
"""
import argparse
import concurrent.futures as cf
import html
import json
import os
import random
import re
import shutil
import string
import subprocess
import sys
import tempfile
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
LINT = ROOT / ".claude/skills/gyemong-cardnews/scripts/lint_copy.py"
CONFIG = json.loads((HERE / "models.json").read_text(encoding="utf-8"))
TYPES = ("carousel", "thread", "shortform")


# ---------- CLI 호출 ----------

def build_cmd(name, outfile):
    m = CONFIG["models"][name]
    model = m.get("model") or ""
    if name == "claude":
        cmd = ["claude", "-p", "--output-format", "text"]
        if model:
            cmd += ["--model", model]
    elif name == "codex":
        cmd = ["codex", "exec", "--skip-git-repo-check", "--sandbox", "read-only",
               "--ephemeral", "-o", str(outfile)]
        if model:
            cmd += ["-m", model]
        cmd.append("-")
    elif name == "gemini":
        cmd = ["gemini", "--approval-mode", "plan", "-o", "text", "-p", ""]
        if model:
            cmd += ["-m", model]
    else:
        raise ValueError(name)
    # 윈도우에서는 npm 전역 설치가 codex.cmd 같은 이름이라 실제 경로로 바꿔 준다
    exe = shutil.which(cmd[0])
    if exe:
        cmd[0] = exe
    return cmd


def call(name, prompt, timeout):
    """프롬프트를 stdin으로 넘기고 마지막 답변 텍스트를 돌려준다."""
    with tempfile.TemporaryDirectory() as td:
        outfile = Path(td) / "last.txt"
        cmd = build_cmd(name, outfile)
        t0 = time.time()
        p = subprocess.run(cmd, input=prompt, capture_output=True, text=True,
                           encoding="utf-8", errors="replace", timeout=timeout, cwd=td)
        took = time.time() - t0
        if p.returncode != 0:
            raise RuntimeError(f"{name} 종료 코드 {p.returncode}: {p.stderr.strip()[:400]}")
        text = outfile.read_text(encoding="utf-8") if outfile.exists() else p.stdout
        return text.strip(), took


def extract_json(text):
    """답변에서 JSON 객체 하나를 꺼낸다. 코드 펜스와 앞뒤 잡담을 허용한다."""
    fence = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.S)
    if fence:
        return json.loads(fence.group(1))
    start = text.find("{")
    if start < 0:
        raise ValueError("답변에 JSON이 없음 (빈 답변이거나 형식 무시)")
    depth = 0
    for i in range(start, len(text)):
        if text[i] == "{":
            depth += 1
        elif text[i] == "}":
            depth -= 1
            if depth == 0:
                return json.loads(text[start:i + 1])
    raise ValueError("JSON을 찾지 못함")


def run_parallel(jobs, timeout, log):
    """jobs: {key: (model_name, prompt)} → {key: text 또는 None}"""
    results = {}
    with cf.ThreadPoolExecutor(max_workers=len(jobs) or 1) as ex:
        futs = {ex.submit(call, m, p, timeout): k for k, (m, p) in jobs.items()}
        for f in cf.as_completed(futs):
            k = futs[f]
            try:
                text, took = f.result()
                log(f"  {k} 완료 ({took:.0f}초)")
                results[k] = text
            except Exception as e:  # 한 모델이 실패해도 나머지로 계속
                log(f"  {k} 실패: {e}")
                results[k] = None
    return results


# ---------- 단계 ----------

def fill(template, **kw):
    for k, v in kw.items():
        template = template.replace("{{" + k + "}}", v)
    return template


def stage_draft(args, brief, out, log):
    tpl = (HERE / "prompts/draft.md").read_text(encoding="utf-8")
    schema = (HERE / f"prompts/schema_{args.type}.md").read_text(encoding="utf-8")
    jobs = {}
    for m in args.models:
        angle = CONFIG["angles"][args.type].get(m, "")
        jobs[m] = (m, fill(tpl, BRIEF=brief, SCHEMA=schema, ANGLE=angle, N=str(args.per_model)))
    log(f"1단계 초안: {', '.join(args.models)} 각 {args.per_model}개")
    raw = run_parallel(jobs, args.timeout, log)

    drafts = []
    for m, text in raw.items():
        if text is None:
            continue
        (out / "raw").mkdir(exist_ok=True)
        (out / "raw" / f"{m}-draft.txt").write_text(text, encoding="utf-8")
        try:
            for d in extract_json(text)["drafts"][: args.per_model]:
                drafts.append({"model": m, "draft": d})
        except Exception as e:
            log(f"  {m} 초안 해석 실패: {e}")

    # 익명 ID 부여 (모델 이름을 검토자에게 숨긴다)
    random.shuffle(drafts)
    for i, d in enumerate(drafts):
        d["id"] = string.ascii_uppercase[i]
    return drafts


def stage_review(args, brief, drafts, out, log):
    tpl = (HERE / "prompts/review.md").read_text(encoding="utf-8")
    jobs = {}
    for m in args.models:
        others = [{"id": d["id"], **d["draft"]} for d in drafts if d["model"] != m]
        if not others:
            continue
        jobs[m] = (m, fill(tpl, BRIEF=brief,
                           DRAFTS=json.dumps(others, ensure_ascii=False, indent=1)))
    log("2단계 교차 검토 (자기 시안 제외, 익명)")
    raw = run_parallel(jobs, args.timeout, log)

    reviews = {d["id"]: [] for d in drafts}
    for m, text in raw.items():
        if text is None:
            continue
        (out / "raw" / f"{m}-review.txt").write_text(text, encoding="utf-8")
        try:
            for s in extract_json(text)["scores"]:
                if s.get("id") in reviews:
                    s["reviewer"] = m
                    reviews[s["id"]].append(s)
        except Exception as e:
            log(f"  {m} 검토 해석 실패: {e}")
    return reviews


def stage_lint(args, drafts, log):
    log("3단계 규칙 검사")
    issues = {}
    for d in drafts:
        if args.type == "carousel":
            with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
                json.dump(d["draft"], f, ensure_ascii=False)
            p = subprocess.run([sys.executable, str(LINT), f.name], capture_output=True, text=True,
                               encoding="utf-8", errors="replace", env={**os.environ, "PYTHONIOENCODING": "utf-8"})
            Path(f.name).unlink()
            lines = [l[3:] for l in p.stdout.splitlines() if l.startswith(" - ")]
            if p.returncode not in (0, 1):
                lines = ["형식 오류: " + (p.stderr.strip().splitlines() or ["알 수 없음"])[-1]]
        else:
            lines = text_lint(json.dumps(d["draft"], ensure_ascii=False))
        issues[d["id"]] = lines
    return issues


def text_lint(text):
    """캐러셀 외 유형용 간단 검사: lint_copy의 금지어 목록을 재사용한다."""
    sys.path.insert(0, str(LINT.parent))
    import lint_copy  # noqa
    probs = []
    lint_copy.check_text("본문", text, probs)
    return sorted(set(probs))


CRITERIA = ("fact", "rules", "hook", "clarity")


def rank(drafts, reviews, issues):
    for d in drafts:
        rs = reviews.get(d["id"], [])
        if rs:
            avg = sum(sum(float(r.get(c, 0)) for c in CRITERIA) / len(CRITERIA) for r in rs) / len(rs)
        else:
            avg = 0.0
        d["review_avg"] = round(avg, 2)
        d["lint"] = issues.get(d["id"], [])
        d["score"] = round(avg - 0.5 * len(d["lint"]), 2)  # 위반 1건당 0.5점 감점
        d["reviews"] = rs
    return sorted(drafts, key=lambda d: d["score"], reverse=True)


# ---------- 비교 페이지 ----------

def render_draft(dtype, d):
    e = html.escape
    if dtype == "carousel":
        rows = "".join(
            f"<tr><td>{s.get('n', '')}</td><td>{e(s.get('role', ''))}</td><td class=t>{e(s.get('title', ''))}</td>"
            f"<td class=num>{e(str(s.get('number', '')))}</td><td>{'<br>'.join(e(b) for b in s.get('body', []))}</td>"
            f"<td class=sub>{e(s.get('visual', ''))}<br>{e(s.get('source', ''))}</td></tr>"
            for s in d.get("slides", []))
        return ("<table><tr><th>장</th><th>역할</th><th>소제목</th><th>숫자</th><th>본문</th><th>시각 요소, 출처</th></tr>"
                f"{rows}</table>")
    if dtype == "thread":
        posts = [d.get("first", "")] + d.get("replies", [])
        return "".join(f"<p><span class=sub>{i + 1}</span> {e(p)}</p>" for i, p in enumerate(posts))
    return f"<p class=t>{e(d.get('title', ''))}</p><pre>{e(d.get('script', ''))}</pre>"


def write_compare(path, dtype, ranked):
    e = html.escape
    cards = []
    for rank_i, d in enumerate(ranked, 1):
        rv = "".join(
            f"<li><span class=sub>{e(r['reviewer'])}</span> "
            + " / ".join(f"{c} {r.get(c, '-')}" for c in CRITERIA)
            + f"<br>{e(r.get('comment', ''))}</li>" for r in d["reviews"])
        lint = "".join(f"<li>{e(x)}</li>" for x in d["lint"]) or "<li>위반 없음</li>"
        cards.append(
            f"<section><h2><span class=num>{rank_i}위</span> 시안 {d['id']} "
            f"<span class=sub>{e(d['model'])} · 종합 {d['score']} · 검토 평균 {d['review_avg']} · 위반 {len(d['lint'])}건</span></h2>"
            f"{render_draft(dtype, d['draft'])}"
            f"<div class=cols><div><h3>교차 검토</h3><ul>{rv or '<li>없음</li>'}</ul></div>"
            f"<div><h3>규칙 검사</h3><ul>{lint}</ul></div></div></section>")
    page = f"""<!DOCTYPE html><html lang=ko><head><meta charset=utf-8><title>시안 비교</title>
<style>
body{{background:#000;color:#F5F5F5;font-family:"Noto Sans KR",sans-serif;max-width:1200px;margin:40px auto;padding:0 24px;line-height:1.6}}
h1,h2{{font-family:"Noto Serif KR",serif}} h3{{font-size:14px;color:#CCC;letter-spacing:.1em}}
section{{border-top:2px solid #FF2E2E;padding:24px 0 40px}}
table{{width:100%;border-collapse:collapse;font-size:14px}} td,th{{border-top:1px solid #333;padding:8px;vertical-align:top;text-align:left}}
th{{color:#CCC;font-weight:500}} .t{{font-family:"Noto Serif KR",serif;font-weight:700}}
.num{{color:#FF2E2E;font-weight:700}} .sub{{color:#CCC;font-size:13px;font-weight:400}}
.cols{{display:grid;grid-template-columns:1fr 1fr;gap:24px;font-size:13px}} pre{{white-space:pre-wrap;font-family:inherit}}
</style></head><body><h1>시안 비교 ({dtype})</h1>{''.join(cards)}</body></html>"""
    path.write_text(page, encoding="utf-8")


# ---------- 명령 ----------

def cmd_check(args):
    ok = True
    for m in CONFIG["models"]:
        exe = build_cmd(m, Path("/dev/null"))[0]
        if not shutil.which(exe):
            print(f"{m}: 설치 안 됨 ({exe} 명령 없음)")
            ok = False
            continue
        try:
            text, took = call(m, "OK 두 글자만 답하라.", 120)
            print(f"{m}: 응답 확인 ({took:.0f}초) {text[:20]!r}")
        except Exception as e:
            print(f"{m}: 호출 실패 {e}")
            ok = False
    return 0 if ok else 1


def cmd_draft(args):
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    log_lines = []

    def log(msg):
        print(msg, flush=True)
        log_lines.append(msg)

    brief = Path(args.brief).read_text(encoding="utf-8")
    for c in args.context or []:
        brief += f"\n\n[참고 규칙: {Path(c).name}]\n" + Path(c).read_text(encoding="utf-8")

    drafts = stage_draft(args, brief, out, log)
    if not drafts:
        log("초안이 하나도 없음. check 명령으로 로그인 상태를 확인할 것")
        return 1
    reviews = stage_review(args, brief, drafts, out, log)
    issues = stage_lint(args, drafts, log)
    ranked = rank(drafts, reviews, issues)

    (out / "results.json").write_text(json.dumps(
        {"type": args.type, "ranked": ranked}, ensure_ascii=False, indent=1), encoding="utf-8")
    write_compare(out / "compare.html", args.type, ranked)
    (out / "run.log").write_text("\n".join(log_lines), encoding="utf-8")
    log("4단계 순위")
    for i, d in enumerate(ranked, 1):
        log(f"  {i}위 시안 {d['id']} ({d['model']}) 종합 {d['score']} 위반 {len(d['lint'])}건")
    log(f"결과: {out / 'results.json'}, {out / 'compare.html'}")
    return 0


def main():
    for stream in (sys.stdout, sys.stderr):  # 윈도우 콘솔 한글 출력
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:
            pass
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check", help="세 CLI 설치와 로그인 확인")
    d = sub.add_parser("draft", help="3자 시안 생성")
    d.add_argument("--type", choices=TYPES, required=True)
    d.add_argument("--brief", required=True)
    d.add_argument("--out", required=True)
    d.add_argument("--context", action="append", help="함께 보낼 규칙 파일 (여러 번 가능)")
    d.add_argument("--per-model", type=int, default=2)
    d.add_argument("--models", default=",".join(CONFIG["models"]))
    d.add_argument("--timeout", type=int, default=600)
    args = ap.parse_args()
    if args.cmd == "check":
        sys.exit(cmd_check(args))
    args.models = [m.strip() for m in args.models.split(",") if m.strip()]
    sys.exit(cmd_draft(args))


if __name__ == "__main__":
    main()
