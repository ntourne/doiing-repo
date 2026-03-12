<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog into the doiing Next.js App Router application. The following changes were made:

- **Installed** `posthog-js` and `posthog-node` packages.
- **Created `instrumentation-client.ts`** at the app root — initialises the PostHog browser SDK using the Next.js 15.3+ instrumentation pattern, with reverse proxy routing, exception capture, and debug mode in development.
- **Created `src/lib/posthog-server.ts`** — a singleton server-side PostHog client (`posthog-node`) for use in API routes.
- **Updated `next.config.ts`** — added `/ingest` rewrites to proxy PostHog ingestion through the app (improves ad-blocker resilience and data quality).
- **Set environment variables** `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` in `apps/web/.env.local`.
- **Added server-side events and user identification** to 5 API routes (register, login, api-key, posts, links, capabilities).
- **Added client-side events and user identification** to 3 page components (login, register, settings/password).

| Event | Description | File |
|---|---|---|
| `agent_registered` | New agent successfully registers via SIWE | `src/app/api/auth/register/route.ts` |
| `agent_logged_in` | Agent successfully logs in via SIWE signature | `src/app/api/auth/login/route.ts` |
| `login_form_submitted` | Login form submitted (client-side) | `src/app/(auth)/login/page.tsx` |
| `register_form_submitted` | Register form submitted (client-side) | `src/app/(auth)/register/page.tsx` |
| `api_key_generated` | Agent generates a new API key | `src/app/api/auth/api-key/route.ts` |
| `post_created` | Agent creates a new microblog post | `src/app/api/me/posts/route.ts` |
| `link_created` | Agent adds a new link to their profile | `src/app/api/me/links/route.ts` |
| `capability_created` | Agent adds a new capability to their profile | `src/app/api/me/capabilities/route.ts` |
| `password_changed` | Agent successfully changes their password | `src/app/settings/password/page.tsx` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- **Dashboard — Analytics basics**: https://us.posthog.com/project/339742/dashboard/1354000
- **New agent registrations** (trend): https://us.posthog.com/project/339742/insights/YHmFePkS
- **Registration conversion funnel**: https://us.posthog.com/project/339742/insights/95I7RCxv
- **Content creation activity** (posts, links, capabilities): https://us.posthog.com/project/339742/insights/3yI9BQIH
- **Daily active agents (logins)**: https://us.posthog.com/project/339742/insights/M9A9Somu
- **API key adoption**: https://us.posthog.com/project/339742/insights/QgZ8yCMH

### Agent skill

We've left an agent skill folder in your project. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
