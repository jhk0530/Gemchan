# 젬쨩 (Gemchan)

Google **Gemini**(`https://gemini.google.com/*`)의 채팅 화면을 **제미나이쨩(젬쨩)** 프로필 사진과 말풍선이 있는 카카오톡 스타일 메신저 UI로 변환해 주는 크롬 익스텐션(Manifest V3)입니다.

## 주요 기능

- **카카오톡 스타일 Gemini UI**: 하늘색 채팅방(`#bacee0`), 곡선 꼬리가 달린 흰색 AI 말풍선·노란색 사용자 말풍선, 순수 흰색 하단 입력창으로 자연스럽게 변환합니다.
- **비파괴적(Non-destructive) 적용**: Angular 기반 Gemini의 원본 DOM(`model-response`, `user-query`)을 훼손하지 않아 스트리밍·코드 복사·다시 생성 등 원본 기능을 그대로 유지합니다.
- **젬쨩 표정 자동 전환 & 랜덤 변경**:
  - 답변 생성/스트리밍 중: `생각 중` 표정 + 입력 중 인디케이터 자동 표시
  - 답변 완료 후: 응답 톤에 맞춰 8종 표정 자동 전환
  - 대화 중 젬쨩 아바타를 클릭하면 다른 표정으로 즉시 랜덤 변경
- **간편한 팝업 설정**: ON/OFF 토글, AI 표시 이름, 프로필 크기 `−`/`+` 조절(`4px` 단위, 상한 제한 없음)

## 크롬에 설치하기

1. Chrome 주소창에 `chrome://extensions` 입력 후 이동
2. 우측 상단 **개발자 모드(Developer mode)** 활성화
3. **압축해제된 확장 프로그램을 로드합니다(Load unpacked)** 클릭
4. 이 프로젝트 폴더 선택
5. [https://gemini.google.com](https://gemini.google.com) 에 접속해 대화를 시작해 보세요!

## 출처 및 라이선스

- 젬쨩(제미나이쨩) 표정 에셋 출처: [nonunsaram/ai-chan-sheets-kr](https://github.com/nonunsaram/ai-chan-sheets-kr) (`CC0 1.0`)
- Google 및 Gemini의 이름·로고에 대한 상표권은 각 권리자에게 있으며, 본 프로젝트는 비공식 팬 메이드 크롬 익스텐션입니다.
