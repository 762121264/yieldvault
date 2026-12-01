# YieldVault — project status

> **Important:** This repository is currently a weather-dashboard starter, not a savings, banking, or investment application. It does not yet contain user accounts, authentication, balances, deposits, withdrawals, or investment functionality.

## Current weather-demo features
- Search current weather by city.
- Request weather for the browser's current location.
- Display temperature, description, humidity, wind speed, and an icon.

## Run locally
1. Clone the repository:
   `git clone https://github.com/762121264/yieldvault.git`
2. Copy the example configuration:
   `cp config.example.js config.js`
3. Add a valid OpenWeatherMap key to `config.js`.
4. Start a local static server, for example:
   `python -m http.server 8000`
5. Open `http://localhost:8000`.

The page loads `config.js` (not `config.example.js`). The real `config.js` file is ignored by Git.

## API-key security warning
A key placed in browser JavaScript is visible to visitors through browser developer tools and network requests. Ignoring `config.js` prevents accidental commits, but **does not make a browser-delivered key secret**. Use a server-side API proxy with the key stored in the hosting provider's server environment for any public deployment. Do not reuse a weather API key as an authentication credential.

## Authentication status
There is currently no authentication implementation. In particular, the app has no registration or login flow, password handling, sessions, access tokens, refresh tokens, role checks, or protected data. See [AUTHENTICATION.md](AUTHENTICATION.md) for the proposed secure foundation and implementation checklist.

## Proposed next phase
Before this project is used for any real financial purpose, it needs a properly configured identity provider, server-side authorization, database access controls, security review, and applicable legal/compliance review. The next implementation should be a **sandbox-only demonstration**; do not collect real deposits, promise returns, or handle real financial credentials.

## Deployment
The current weather demo can be hosted as a static site. A future authenticated application will also need a trusted backend and a configured identity/database provider; static hosting alone is not sufficient for secure server-side authorization.


## Authentication sandbox files
- `auth-demo.html` and `auth-demo.js`: email/password sign-up, sign-in, session restoration, and sign-out using the official Supabase JavaScript client (pinned to v2.120.0).
- `supabase-config.example.js`: configured with this project’s public URL and publishable key. These values are intended for browser use; never add a secret/service-role key.
- `supabase-schema.sql`: minimal profile table with row-level security and per-user ownership policies.

To activate the sandbox, create a Supabase project, configure the site's redirect URL in Auth settings, run `supabase-schema.sql` in its SQL editor, copy the example config to `supabase-config.js`, and enter the project's URL and publishable key. Add `supabase-config.js` to Git ignore before entering any values. Test email confirmation and password sign-in using a test-only account. This repository does not create a project or activate authentication by itself.
