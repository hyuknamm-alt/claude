# 3자 시안 오케스트레이터 설치 안내

클로드 코드가 지휘하고, GPT(코덱스 CLI)와 제미나이(제미나이 CLI)를 구독 계정으로 불러 시안을 함께 만든다. API 키는 쓰지 않는다.

## 1. 설치 (내 컴퓨터, 한 번만)

1. Node.js 20 이상 설치: https://nodejs.org 에서 LTS 버전
2. 터미널에서 두 CLI 설치

       npm install -g @openai/codex @google/gemini-cli

3. 로그인
   - GPT: 터미널에서 codex 실행 후 "Sign in with ChatGPT" 선택, 브라우저에서 200달러 요금제 계정으로 로그인
   - 제미나이: 터미널에서 gemini 실행 후 "Login with Google" 선택, Google AI Pro 구독 계정으로 로그인
   - 클로드: 클로드 코드에 이미 로그인된 상태면 그대로 쓴다
4. 이 저장소 폴더에서 확인

       python3 shared/orchestrator/orchestrate.py check

   세 줄 모두 "응답 확인"이 나오면 끝이다.

## 2. 쓰는 법

클로드 코드에서

    /draft gyemong carousel <원고 붙여넣기 또는 파일 경로>

진행 순서
1. 클로드가 brief.md(작업 지시서)를 쓴다.
2. 세 모델이 각자 다른 각도로 시안 2개씩, 총 6개를 쓴다.
3. 각 모델이 자기 것이 아닌 시안을 익명으로 채점한다(사실, 규칙, 후킹, 명료성).
4. 규칙 검사(lint_copy.py)로 금지어, 글자 수, 출처 누락을 잡아 감점한다.
5. 클로드가 상위 3개를 다듬어 보여주고, 비교 페이지(compare.html)를 만든다.
6. 번호만 고르면 완성본을 만든다.

## 3. 조정

- models.json의 model: 비워 두면 각 CLI의 기본 모델을 쓴다. 특정 모델을 쓰려면 이름을 적는다.
- models.json의 angles: 모델별로 맡길 각도. 시안이 서로 비슷하게 나오면 여기를 바꾼다.
- --per-model 3: 모델당 시안 수를 늘린다.
- --models claude,codex: 특정 모델만 쓴다.

## 4. 안전 설정

- 코덱스는 읽기 전용 샌드박스, 제미나이는 plan(읽기 전용) 모드로 부른다. 시안 작성 중에 파일을 고치지 않는다.
- 각 모델은 임시 폴더에서 실행되므로 저장소 파일을 읽지 않는다. 필요한 규칙은 --context로 지시서에 붙여 보낸다.
- 웹 채팅 화면을 자동 클릭하는 방식은 쓰지 않는다(약관 위반 소지).

## 5. 윈도우

- 파이썬은 python 대신 py 명령으로 부를 수 있다: py shared\orchestrator\orchestrate.py check
- npm 전역 설치 폴더(npm config get prefix)가 PATH에 있어야 codex, gemini, claude 명령을 찾는다.
