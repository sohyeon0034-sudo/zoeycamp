# 마이마이섬 iOS 출시 준비

웹 게임을 그대로 앱 안에 넣는 방식(Capacitor)이에요. 게임 파일은 모두 앱 안에 들어가고, 앱을 열 때 GitHub Pages를 거치지 않아요.

## 이미 준비된 것 (저장소 안)
- `capacitor.config.ts`: 앱 이름 **마이마이섬**, 번들 ID `com.maimaiisland.app`(아래 1-3에서 바꿀 수 있어요)
- `npm run build:app`: 앱용 빌드를 `dist-app/`에 만들어요 (상대 경로, 서비스워커 없음, API 키 없음)
- `npm run ios`: 앱용 빌드 → iOS 프로젝트에 복사 → Xcode 열기
- `resources/ios/AppIcon-1024.png`: 앱스토어 아이콘 (1024×1024, 투명 없음)
- `public/privacy.html`: 개인정보 처리방침 → https://sohyeon0034-sudo.github.io/zoeycamp/privacy.html

## 1. 직접 해야 하는 일 (계정·결제·설치)
1. **Apple Developer Program 가입** (연 129,000원 / $99): https://developer.apple.com/programs/enroll/
   - 개인으로 가입하면 앱스토어 판매자 이름이 본명으로 나와요. 회사 이름으로 내려면 사업자 + D-U-N-S 번호가 필요해요.
2. **Xcode 설치**: Mac App Store에서 Xcode를 설치하고 한 번 실행해서 추가 구성요소를 설치해요. 그다음 터미널에서:
   ```bash
   sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
   ```
3. **번들 ID 정하기**: 한 번 올리면 못 바꿔요. 지금은 `com.maimaiisland.app`이에요. 바꾸고 싶으면 알려 주세요.
4. App Store Connect에서 **세금·계좌 정보**는 유료 앱이나 인앱결제를 할 때만 필요해요. 무료 출시라면 나중에 해도 돼요.

## 2. Xcode 설치 후 (Claude가 할 수 있어요)
```bash
npm run build:app
npx cap add ios --packagemanager SPM
npx cap sync ios
```
- `ios/App/App/Assets.xcassets/AppIcon.appiconset`에 1024 아이콘을 넣어요.
- 시뮬레이터에서 실행해 보고 확인해요: 소리, 저장, 노치·홈바 여백, 사진 고르기, 외부 링크 열기.
- `Info.plist`에 사진 접근 설명(`NSPhotoLibraryUsageDescription`)을 넣어요: "책 표지와 추억 사진을 고를 때 사용해요."

## 3. 앱스토어에 올리기 (사용자 + Claude)
1. Xcode → Signing & Capabilities에서 Team을 내 개발자 계정으로 고르기 (로그인은 직접)
2. Product → Archive → Distribute App → App Store Connect
3. TestFlight에 올라오면 내 아이폰에서 먼저 설치해서 테스트
4. App Store Connect에서 앱 정보 채우기 (Claude가 문구 초안 작성):
   - 이름 · 부제 · 설명 · 키워드 · 카테고리(게임 > 시뮬레이션 / 캐주얼)
   - 스크린샷: 6.9인치(1320×2868) 최소 1장, 권장 3~5장
   - 개인정보 처리방침 URL: 위 privacy.html
   - 앱 개인정보 라벨: **"데이터를 수집하지 않음"** (지금 코드 기준)
   - 연령 등급 설문, 저작권 표기(© 2026 이름)
5. 심사 제출 → 보통 1~3일

## 4. 심사 전에 확인할 위험 요소
- **웹 포장 앱 거절(가이드라인 4.2)**: 웹사이트를 감싼 것 같으면 거절될 수 있어요. 마이마이섬은 파일이 앱 안에 있고 3D 게임이라 괜찮은 편이에요. 다만 보강하면 더 안전해요:
  - 진동(햅틱)이나 로컬 알림 같은 앱다운 기능 하나 추가
  - 오프라인에서도 열리게 하기: 지금은 Tailwind와 글꼴을 인터넷에서 받아요(`index.html`). 처음 실행할 때 인터넷이 없으면 화면이 깨질 수 있어서, 출시 전에 앱 안으로 넣는 걸 추천해요.
- **디지털 재화 결제(3.1.1)**: 💎 진주 같은 유료 재화를 팔려면 반드시 Apple 인앱결제를 써야 해요. 지금은 `MONETIZATION_ENABLED = false`라 해당 없어요. 첫 출시는 무료로 내고, 결제는 나중에 붙이는 걸 추천해요.
- **제휴 링크(셀렉트숍)**: 실물 상품 제휴 링크는 허용돼요. 광고 표시가 계속 보이게 해 둔 지금 방식을 유지해요.
- **관리자 모드**: 앱 안에서는 `?admin=1` 주소를 칠 수 없어요. 심사용 빌드에 예시 상품(관리자 전용 진열대)이 보이지 않는지 확인해요.
- **AI 기능**: 출시 빌드에는 Gemini 키가 없어서 AI 대화 기능은 동작하지 않아요. 앱에서 그 버튼이 보이면 숨기거나 안내 문구를 넣어요.
- **저작권**: 앱 안 그림·소리는 직접 만든 것이나 브라우저 합성음이에요. 음악 파일(`public/audio`)의 라이선스는 출시 전에 다시 확인해요.

## 5. 저장 데이터 이어가기
앱과 사파리(홈 화면 앱)는 저장 공간이 달라서, 지금 폰의 섬이 앱으로 자동으로 넘어가지 않아요. 필요하면 "섬 내보내기/불러오기"(코드 복사)를 만들어 옮길 수 있어요.
