# cf_relay

두레이 웹훅 중계용 Cloudflare Worker. 웹훅이 오면 "대기" 표시만 KV에 저장하고, 로컬 PC가 주기적으로 조회해 처리한다.

- `POST /webhook?k=TOKEN` 두레이가 호출
- `GET /pending?k=TOKEN` 로컬 PC가 조회
- `POST /ack?k=TOKEN&ts=N` 처리 완료 기록

토큰은 코드에 없고 Worker 비밀값(`HOOK_TOKEN`)으로만 저장한다: `npx wrangler secret put HOOK_TOKEN`
배포: `npx wrangler deploy`
