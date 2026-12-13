---
description: 클로드, GPT, 제미나이 3자 협업으로 시안 여러 개를 뽑아 비교표로 보여준다
argument-hint: [계정] [유형 carousel|thread|shortform] [원고 또는 원고 파일 경로]
---

요청: $ARGUMENTS

아래 순서로 진행한다. 결과물만 간결하게 보고한다.

1. 입력 확인
   - 계정(gyemong, health, studymagazine), 유형(carousel, thread, shortform), 원고가 요청에 없으면 AskUserQuestion으로 하나씩 묻는다.
   - 원고에 출처 없는 숫자가 있으면 이 단계에서 묻는다.
   - 계몽 캐러셀이면 gyemong-cardnews 스킬의 시작 단계 양식 중 카테고리, 장 수, 표지 방식만 묻고 나머지는 기본값을 쓴다.

2. 작업 폴더와 지시서
   - 슬러그는 YYMMDD-주제영문소문자 꼴로 정한다.
   - 폴더: carousel은 accounts/<계정>/04_carousel/<슬러그>/, thread는 02_threads/<슬러그>/, shortform은 05_shortform/<슬러그>/
   - 그 폴더에 brief.md를 쓴다. 들어갈 것: 계정과 유형, 카테고리, 장 수, 표지 방식, 독자, 원고 원문 전체(출처와 날짜 포함), 이번 요청에서 직접 지정한 조건.

3. 3자 시안 생성 (시간이 걸리므로 백그라운드로 실행)

   python3 shared/orchestrator/orchestrate.py draft --type <유형> --brief <폴더>/brief.md --out <폴더>/drafts --context CLAUDE.md [--context .claude/skills/gyemong-cardnews/SKILL.md]

   - 계몽 캐러셀일 때만 두 번째 context를 붙인다.
   - 어떤 모델이 실패하면 나머지 결과로 계속 가고, 실패한 모델과 이유를 보고에 적는다. 셋 다 실패하면 check 명령 결과를 보여주고 멈춘다.

4. 최종 후보 정리
   - drafts/results.json을 읽고 상위 3개를 고른다. 1위와 구성이 거의 같은 시안은 건너뛰고 다음 순위를 올린다.
   - 각 후보를 교차 검토 comment와 규칙 검사 결과에 맞춰 고친다. 원고에 없는 사실을 새로 넣지 않는다.
   - 캐러셀은 고친 카피를 drafts/final-1.json, final-2.json, final-3.json으로 저장하고 lint_copy.py로 다시 검사해 통과시킨다. 다른 유형은 final-N.md로 저장한다.

5. 보고 (이 형식만)
   - 후보 1~3: 원래 쓴 모델, 구성 한 줄, 표지(또는 첫 글) 문구, 종합 점수, 고친 점 한 줄
   - 비교 페이지 경로: <폴더>/drafts/compare.html
   - 마지막 줄: "번호를 고르시면 그 시안으로 완성본을 만듭니다."

6. 사용자가 번호를 고르면
   - 캐러셀: gyemong-cardnews 스킬의 작업 순서 4단계부터 진행한다(HTML 또는 피그마).
   - 스레드: 고른 시안을 <폴더>/final.md로 확정한다.
   - 숏폼: 고른 대본으로 shared/templates/shortform_script.md 양식을 채우고, 컷마다 prompts/higgsfield/컷번호.txt와 prompts/flow/컷번호.txt를 만든다.
