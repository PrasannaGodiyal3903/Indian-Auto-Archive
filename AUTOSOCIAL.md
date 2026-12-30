# AutoSocial

AutoSocial lives at `/admin/autosocial`. It uses Supabase Postgres and Storage, Brave Search, Google Gemini, Playwright Chromium and Meta's Instagram API with Instagram Login. The default policy is hybrid, mixed content, daily at 09:00 Asia/Kolkata. Automatic publishing starts paused.

## Deployment

1. Apply `supabase/migrations/002_autosocial.sql` to the project's Supabase database. This creates private research storage, public JPEG delivery storage, RLS-protected tables and the job lease and rate-limit functions. Do not expose service-role credentials to browsers.
2. Configure the variables in `.env.example` on the server. Set `NEXT_PUBLIC_ARCHIVE_URL` to the actual HTTPS production origin, with no path. Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to your project URL and legacy service-role JWT. Use the actual archive origin for OAuth redirects and CSRF validation.
3. Set a strong `AUTOSOCIAL_ADMIN_PASSWORD` (12 characters minimum), independent random `AUTOSOCIAL_SESSION_SECRET` and `AUTOSOCIAL_CRON_SECRET` (32 characters minimum each), and `AUTOSOCIAL_TOKEN_KEY` to a base64-encoded random 32-byte key. Keep the encryption key stable and backed up securely. Changing it requires reconnecting Instagram.
4. Configure `BRAVE_SEARCH_API_KEY` and `GEMINI_API_KEY`. Optional `GEMINI_MODEL` and `GEMINI_VISION_MODEL` override the default `gemini-3.5-flash-lite`. Search results are limited to the publisher allowlist in `sources.ts`. The model's factual review can make mistakes, so inspect source evidence and use the approval queue.
5. Create a Meta app with Instagram Login and configure the exact redirect URI `https://YOUR_PRODUCTION_ORIGIN/api/autosocial/oauth/callback`. Use an eligible Business or Creator account, enable the Instagram product and request the required access level for `instagram_business_basic` and `instagram_business_content_publish`. Set `META_APP_ID`, `META_APP_SECRET` and `META_GRAPH_VERSION` to a currently supported version from the Meta app dashboard. Complete any required app review. Connect via the dashboard and test the connection. Tokens are encrypted at rest and refreshed near expiry by the worker. Revoked or expired tokens require reconnecting.
6. Deploy the Next.js server with Chromium and sufficient execution time and memory for rendering and source research. The included `Dockerfile.autosocial` installs Playwright's matching browser and system dependencies. Supply the two public build arguments when building the image, and inject server secrets at runtime. Public Next.js variables are inlined at build time. For a non-container deployment install `npx playwright install --with-deps chromium` in the deployment environment. The cron and action routes request up to 300 seconds. Verify your host supports that duration.
7. In Supabase Vault create `autosocial_base_url` containing the production HTTPS origin without a trailing slash and `autosocial_cron_secret` matching the server secret. Use the Vault interface to avoid putting secrets into source control. Enable pg_cron and pg_net and run `supabase/ops/autosocial_schedule.sql` as the database administrator. This schedules preparation at 18:00 IST, a news check at 08:45 IST, publishing at 09:00 IST and recovery every 15 minutes. The SQL uses UTC cron expressions. The database calls the deployed server, so the laptop can be off. Inspect `cron.job_run_details` and `net._http_response` for dispatch failures. Disable these jobs on database clones.
8. Sign in at the dashboard. Generate the initial 14 concepts and review their evidence and photo rights. Initial concepts never auto-publish. Approve completed posts and enable automatic publishing when ready. The pause switch stops scheduled publishing. A manual publish still requires an approved post or eligible verified news.

## Workflow and safeguards

Research retrieves actual articles, checks exact evidence excerpts and records retrieval dates. High confidence requires recent official evidence, independent corroboration and a second model review. Conflicting research is rejected. Only high-confidence news can bypass approval. The worker rechecks evidence and photo rights before publishing. Repeated topics are blocked and non-news vehicle repeats are limited over 14 days.

Photo discovery uses Wikimedia Commons. Automatic clearance is restricted to CC0 with a matching structured-data vehicle identity and a conservative vision check. Other licenses and uncertain matches enter the photo review queue. An administrator must establish redistribution rights, identity, generation and image quality before approving. Licensed manufacturer or editorial photographs can be uploaded through the dashboard with permission evidence. Manufacturer publicity imagery is not automatically licensed. If no suitable photograph is found, the draft remains unpublished. Approving a photo allows the worker to resume its draft, or use the render action in the dashboard.

Playwright renders original editorial SVG compositions to 1080 × 1350 JPEGs. The output includes source references, photo credits and a closing CTA. Text bounds and dimensions are checked during rendering. Human reviewers should inspect spelling, visual quality and semantic accuracy in the preview. Individual slides and whole carousels can be regenerated. Caption edits reset approval. Public Storage URLs are required for Meta to retrieve images.

Job leases and unique keys guard concurrent execution. Failed preparation and news jobs retry with bounded exponential delays. Publishing failures after entering the publishing state require reconciliation to avoid duplicate posts. Supply the confirmed media ID in the dashboard, or reset only when the container is confirmed expired or failed. Review the activity log for API errors and failed checks.

## Verification

```powershell
npm run typecheck
npm run test:autosocial
npx playwright install chromium
npm run test:autosocial:render
npm run build
```

The render smoke test uses a synthetic colour fixture and intercepted storage requests. It makes no external publishing calls. Live search, database migration, scheduled execution and Meta publishing require configured services and should be verified in the deployed environment. Never test live publishing on a production account without reviewing the intended post.

Meta references

- [Content publishing](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing/)
- [Instagram Platform changelog](https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/)
- [Supabase scheduling](https://supabase.com/docs/guides/functions/schedule-functions)
