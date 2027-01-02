# 비공개 배포 (Cloudflare Workers)

- main에 push하면 Cloudflare가 `npx wrangler deploy`로 배포합니다. 빌드는 없습니다.
- 모든 파일은 `cloudflare/worker.js`의 암호 잠금을 거칩니다. 로그인 없이 받을 수 있는 것은 `manifest.json`과 아이콘 두 개뿐입니다.
- 암호는 Cloudflare의 Secret `APP_PASSWORD`(12자 이상)에만 둡니다. 저장소·커밋·채팅에 적지 않습니다. 암호를 바꾸면 모든 기기의 로그인이 풀립니다.
- 앱에 쓰지 않는 파일을 새로 만들면 `work/`에 두거나 `.assetsignore`에 추가합니다.
- 학습 기록은 기기에만 있으므로 주소가 바뀌면 홈 아래쪽의 `학습 기록 옮기기`로 옮깁니다. Gemini 키는 옮겨지지 않습니다.
