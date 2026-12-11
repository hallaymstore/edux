# X-Maktab sinov versiyasi
Node.js 22+. No dependencies. `npm test` then `npm start`. Routes: `/`, `/panel`, `/healthz`.
Render: Node web service; build `npm test`, start `npm start`, health `/healthz`. Use HTTPS. No legacy services, account imports, private credentials, or external data.
Trial only: each browser gets a distinct short-lived workspace scoped by an HttpOnly cookie. Users can deliberately preview four roles within just that workspace; this is not production identity or an actual admin account. Data is in memory for up to three hours and lost on restart. Do not put real personal information in the trial. Durable storage, production login and assigned roles, monitoring and backups are needed before real-school rollout.
