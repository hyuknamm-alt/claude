#!/usr/bin/env python3
"""계몽매거진 카피 표 검사기.

입력 JSON 형식:
{
  "slides": [
    {"n": 1, "role": "cover", "title": "헤드라인", "number": "3.5%", "body": ["부제"]},
    {"n": 2, "role": "body", "title": "소제목", "number": "120조 원", "body": ["문장1", "문장2"], "source": "출처"},
    {"n": 8, "role": "outro", "title": "한줄 코멘트", "body": ["결론", "지켜볼 날짜"]}
  ],
  "caption": "선택"
}
사용: python3 lint_copy.py copy.json   (문제 없으면 종료 코드 0)
"""
import json
import re
import sys

BANNED = [
    "혁신적", "획기적", "압도적", "역대급", "놀라운", "놀랍",
    "결론적으로", "시사하는 바가 크", "귀추가 주목", "주목할 필요가",
    "읽힌다", "읽힙니다", "방어된다", "방어됩니다", "갈린다", "갈립니다",
    "또렷해진다", "또렷해집니다",
    "정리해 보겠습니다", "알아보겠습니다", "살펴보자", "살펴보겠습니다", "정리하면",
    "아래에서 설명", "하여야 합니다", "로 판단됩니다", "유의하시기 바랍니다",
    "물론 ", "확정할 수는 없지만", "되어지", "보여지", "전문가들은",
    "즉시전달", "단단해", "권합니다", "구조가 됩니다", "할 차례입니다", "구멍을 메우",
    "무게를 아셔야", "상위권", "뒤집으면", "라는 질문이 옵니다", "기대하겠습니다",
    "선결과제", "강함", "강한", "안전함", "핵심 무기", "작동함", "후보임",
    "달라집니다", "달라진다", "경로", "증명", "문이 아닙니다", "듯함",
    "수혜주", "매수 기회", "지금이 기회",
]
BANNED_RE = [
    (re.compile(r"(사라|팔아라|팔라|담아라)(?=[\s.!,]|$)"), "매매 권유"),
    (re.compile(r"\d+\s*(대|가지)\s*(축|요소|원칙|핵심)"), "N대/N가지 묶음"),
    (re.compile("[\u2192\u2190\u21d2\u25a0\u25cf\u25b6\u2605\u2606]"), "화살표·도형 기호"),
]
DASHES = re.compile("[—–―]")
EMOJI = re.compile("[\U0001F000-\U0001FAFF☀-➿️]")
MARKDOWN = re.compile(r"[#*`>]|__")
PLACEHOLDER = re.compile(r"\[[^\]]+\]")


def check_text(where, text, problems):
    for w in BANNED:
        if w in text:
            problems.append(f"{where}: 금지어 '{w}'")
    for rx, label in BANNED_RE:
        if rx.search(text):
            problems.append(f"{where}: {label}")
    if DASHES.search(text):
        problems.append(f"{where}: 줄표 사용")
    if EMOJI.search(text):
        problems.append(f"{where}: 이모지 사용")
    if MARKDOWN.search(text):
        problems.append(f"{where}: 마크다운 기호(#, *)")
    if PLACEHOLDER.search(text):
        problems.append(f"{where}: 대괄호 자리표시자 남음")


def main(path):
    data = json.load(open(path, encoding="utf-8"))
    slides = data["slides"]
    problems = []

    if not 7 <= len(slides) <= 9 and data.get("format", "cardnews") == "cardnews":
        problems.append(f"장 수 {len(slides)}: 카드뉴스는 7~9장")

    for s in slides:
        n, role = s["n"], s["role"]
        tag = f"{n:02d}장({role})"
        title = s.get("title", "")
        body = s.get("body", [])
        check_text(f"{tag} 제목", title, problems)
        for i, b in enumerate(body, 1):
            check_text(f"{tag} 본문{i}", b, problems)
            if len(b) > 60:
                problems.append(f"{tag} 본문{i}: {len(b)}자 (60자 이내)")

        if role == "cover":
            if title and len(title) > 20:
                problems.append(f"{tag} 헤드라인 {len(title)}자 (표지 20자 이내)")
            if len(body) > 1:
                problems.append(f"{tag} 부제는 1줄")
        elif role == "body":
            if len(title) > 15:
                problems.append(f"{tag} 소제목 {len(title)}자 (15자 이내)")
            if title.endswith(("다", "요", "까", ".", "?", "!")):
                problems.append(f"{tag} 소제목은 명사로 끝낸다")
            if not 2 <= len(body) <= 3:
                problems.append(f"{tag} 본문 {len(body)}문장 (2~3문장)")
            has_number = bool(re.search(r"\d", s.get("number", "") + "".join(body)))
            if has_number and not s.get("source"):
                problems.append(f"{tag} 숫자가 있는데 출처 없음")
        elif role == "outro":
            if title != "한줄 코멘트":
                problems.append(f"{tag} 제목은 '한줄 코멘트'")
            if not 2 <= len(body) <= 3:
                problems.append(f"{tag} 결론 {len(body)}문장 (2~3문장)")
        if len(title) > 40:
            problems.append(f"{tag} 제목 {len(title)}자 (40자 이내)")

    if slides and slides[0]["role"] != "cover":
        problems.append("첫 장은 cover")
    if slides and slides[-1]["role"] != "outro":
        problems.append("마지막 장은 outro")

    if data.get("caption"):
        check_text("캡션", data["caption"], problems)

    if problems:
        print("문제 %d건" % len(problems))
        for p in problems:
            print(" - " + p)
        return 1
    print("통과")
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1]))
