# 금빛 타워 철거

**Gold Tower Demolition** · v0.5.0 · 한국어 · 1인용 3인칭 액션

![야간 작업복을 입은 신입과 금빛 타워의 게임 시작 화면](media/title.png)

첫 출근입니다. 오늘 할 일은 2층짜리 건물을 철거하는 것. 승강기는 고장 났고 복도 끝에는 빨간 드럼통이 하나 있습니다. 길을 뚫고 하역장을 지나 2층의 거대 로봇을 멈추세요.

**[itch.io에서 무료로 플레이](https://sesang06.itch.io/gold-tower-demolition)**

PC에서 **Run game → 게임 시작**을 누르세요. 로그인이나 결제 없이 브라우저에서 실행됩니다. 오프닝은 클릭이나 Space로 건너뛸 수 있습니다. 첫 실행은 게임 데이터 약 400MB를 준비하므로 인터넷 속도에 따라 시간이 걸립니다.

## 실행 환경

WebGPU를 지원하는 최신 Chrome 또는 Edge와 마우스, 키보드가 필요합니다. 모바일 터치 조작은 지원하지 않습니다. 총격, 폭발과 빠르게 번쩍이는 장면이 있습니다.

앱 내 브라우저에서는 위 링크를 복사해 PC용 Chrome이나 Edge에서 여세요. SharedArrayBuffer 오류가 생기면 다른 브라우저나 아래의 ZIP 실행기를 이용하세요. WebGPU 오류의 경우 그래픽 가속이 켜져 있는지 확인하세요.

## ZIP으로 직접 실행하기

1. [릴리스](https://github.com/sesang06/gold-tower-demolition/releases/tag/v0.5.0)의 **GoldTower-Demolition-0.5.0-Web.zip**과 **play.py**를 같은 폴더에 받으세요. 게임 파일은 약 294MB입니다. 압축은 그대로 두세요.
2. Python 3.10 이상이 설치된 PC에서 해당 폴더를 열고 터미널에서 `py play.py`를 실행하세요. macOS와 Linux의 명령은 `python3 play.py`입니다. Windows에서 테스트했습니다.
3. 브라우저에 노란 **게임 시작** 버튼이 나타나면 클릭하세요. 게임을 마친 후 터미널에서 Ctrl+C로 종료하세요.

[실행기](play.py)는 ZIP의 SHA-256을 확인하고 브라우저용 게임을 이 컴퓨터의 `127.0.0.1`에서 제공합니다. 추가 Python 패키지는 필요하지 않습니다. 기본 브라우저에서 화면이 열리지 않으면 터미널에 표시된 주소를 Chrome이나 Edge로 열어 주세요. 다른 앱이 기본 포트를 사용 중이면 `py play.py --port 8561`로 바꿀 수 있습니다.

## 조작법

| 키 | 동작 |
|:---|:---|
| W A S D · 마우스 | 이동 · 시점 회전 |
| 좌클릭 · 우클릭 | 소총 발사 또는 통 던지기 · 조준 |
| 휠 클릭 · R | 어깨 시점 전환 · 재장전 |
| Space | 점프. 공중에서 한 번 더 누르면 2단 점프 |
| Shift | 이동 중인 방향으로 구르기 |
| E | 상호작용, 견인 장갑 사용, 들고 있는 통 내려놓기 |
| P · F | 일시 정지 및 복귀 · 전체 화면 전환 |

마우스가 게임 밖으로 빠져나오면 게임 화면을 클릭하세요. P 메뉴에서 마우스 감도와 화면 흔들림을 조정할 수 있습니다.

| 1층 하역장 | 2층 사무실 |
|:---:|:---:|
| ![하역장 경비 로봇](media/yard.png) | ![로봇의 장갑판이 열린 순간](media/core.png) |

<details>
<summary>막혔을 때만 펼쳐 보세요</summary>

- **로비**에서 빨간 드럼통을 쏘면 노란 X가 있는 벽이 무너집니다.
- **하역장**에서 장비 상자에 접근해 견인 장갑을 얻으세요. 경비 로봇 네 대를 정지시키고 컨테이너를 내려 2층으로 올라갑니다.
- **보스전**에서는 돌진을 피하세요. 로봇이 기절하면 황금색 장갑판을 조준해 E로 뜯고 노출된 코어에 사격하세요.
- **마지막 발파**는 장갑판 세 개를 제거한 뒤 창밖의 철구를 조준하고 노란 견인 표시가 나타날 때 E를 한 번 누르면 됩니다. 이어서 신입이 발파 버튼을 누릅니다.

</details>

## 이 저장소에 담긴 내용

- [web](web)에는 게임 시작 화면, 조작 안내, 전체 화면 전환과 오프닝 재생을 담당하는 HTML 조각, CSS, JavaScript가 있습니다.
- [릴리스](https://github.com/sesang06/gold-tower-demolition/releases/tag/v0.5.0)에는 Unreal Engine 5.9로 빌드한 WebAssembly 게임과 실행기, SHA-256 파일이 있습니다. GitHub가 자동으로 만드는 Source code 압축 파일에는 게임 실행 데이터가 없습니다.
- 원본 언리얼 프로젝트와 편집용 자료는 별도로 관리합니다. 게임 이용 조건은 타이틀의 **이용 약관**에서 확인할 수 있습니다.

게임 코드, 모델, 환경, 문구와 합성 효과음 제작에 AI 도구를 활용했습니다. Higgsfield에서 캐릭터와 소품 시안을 만들고 Blender 프리비즈를 바탕으로 HappyWan에서 오프닝 애니메이션을 제작했습니다.

Gold Tower Demolition uses Unreal® Engine. Unreal® is a trademark or registered trademark of Epic Games, Inc. in the United States of America and elsewhere.

Unreal® Engine, Copyright 1998 – 2026, Epic Games, Inc. All rights reserved.
