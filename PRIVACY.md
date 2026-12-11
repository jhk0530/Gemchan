# 개인정보처리방침 (Privacy Policy) — 젬쨩 (Gemchan)

최종 수정일: 2026년 12월 11일

**젬쨩(Gemchan)** 크롬 확장 프로그램(이하 "본 확장 프로그램")은 사용자의 개인정보를 최우선으로 보호합니다.

## 1. 수집 및 전송하는 개인정보
본 확장 프로그램은 **어떠한 개인정보, 대화 내용, 방문 기록, 사용 통계도 수집하거나 외부 서버로 전송하지 않습니다.**

- 외부 API 호출, 원격 스크립트 실행, 제3자 분석 도구(Analytics) 또는 광고 트래커를 일절 사용하지 않습니다.
- Gemini 웹페이지(`gemini.google.com`)의 텍스트는 브라우저 내에서 표정 자동 전환을 계산하는 데에만 일시적으로 참조되며, 저장되거나 외부로 유출되지 않습니다.

## 2. 로컬 저장소(`chrome.storage.local`) 사용
사용자 편의를 위해 아래의 환경설정 값만 사용자의 브라우저 로컬 저장소에 저장합니다.

- 확장 프로그램 활성화 여부 (`enabled`)
- AI 표시 이름 (`aiName`)
- 프로필 아바타 크기 (`avatarSize`)

이 데이터는 사용자의 기기 내부에만 저장되며, 확장 프로그램을 삭제하면 브라우저에서 자동으로 함께 제거됩니다.

## 3. 권한 사용 범위
- **`storage`**: 위 환경설정 값을 브라우저 로컬에 저장하고 팝업과 페이지 간에 동기화하기 위해 사용합니다.
- **`https://gemini.google.com/*`**: Gemini 채팅 화면에 메신저 스타일 UI와 캐릭터 아바타를 표시하기 위해서만 동작하며, 다른 웹사이트에는 접근하지 않습니다.

## 4. 문의
개인정보처리방침에 관한 문의 사항은 GitHub 저장소 이슈를 통해 연락해 주세요.
- https://github.com/jhk0530/Gemchan/issues

---

# Privacy Policy — Gemchan (English)

Last updated: December 11, 2026

The **Gemchan** Chrome extension ("the Extension") respects and protects your privacy.

## 1. Data Collection and Transmission
The Extension **does not collect, store externally, sell, or transmit any personal data, chat content, browsing history, or analytics**.

- There are no external servers, remote scripts, third-party analytics, or tracking tools.
- Text displayed on `gemini.google.com` is only read locally in-memory within your browser to match character expressions and is never stored or sent anywhere.

## 2. Local Storage (`chrome.storage.local`)
The Extension stores only your local UI preferences inside your browser:

- Extension enabled/disabled state (`enabled`)
- Custom AI display name (`aiName`)
- Avatar size (`avatarSize`)

This data remains solely on your device and is automatically deleted when you uninstall the Extension.

## 3. Permissions
- **`storage`**: Used strictly to save and sync your local UI preferences between the popup and the Gemini tab.
- **`https://gemini.google.com/*`**: Used strictly to apply the messenger-style CSS and display character avatars on Google Gemini. The Extension does not run on any other website.

## 4. Contact
If you have any questions about this Privacy Policy, please open an issue on GitHub:
- https://github.com/jhk0530/Gemchan/issues
