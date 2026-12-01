# YieldVault authentication — design and implementation status

## Current state
Authentication is **not implemented** in this repository. The existing app is a static weather demo. There are no user records, password flows, sessions, access tokens, refresh tokens, authorization checks, or protected endpoints. Do not treat the current app as a financial service.

## Recommended sandbox architecture
Use a managed identity provider such as Supabase Auth, with a separately configured database and strict Row Level Security (RLS). Keep this first iteration as a non-financial sandbox: sample profiles and sample records only.

### Components
1. **Browser UI** — registration, sign-in, sign-out, and session-state display. It must never decide whether a user is authorized to read or change protected records.
2. **Identity provider** — verifies credentials, handles email confirmation and password recovery, and issues/renews sessions.
3. **Backend/API** — validates the authenticated identity on every protected request and applies server-side authorization rules.
4. **Database** — stores profile and demo data. RLS policies restrict each user's rows to that authenticated user.
5. **Secrets/configuration** — provider URL and public client key may be delivered to the browser where the provider explicitly designs them to be public; service-role keys, database passwords, signing secrets, and private API keys must remain server-side.

## Request flow
1. A user submits registration or sign-in through the UI over HTTPS.
2. The identity provider verifies the credentials. The app must not store or log raw passwords.
3. The provider returns a session/access token according to its supported flow.
4. The client sends the access token with a request to a protected backend endpoint.
5. The backend verifies the token's signature/issuer/audience/expiry using the provider's supported SDK or verification method.
6. The backend checks the user's role and requested action. The database independently enforces RLS.
7. Only authorized data is returned. Sign-out clears the local session using the provider's SDK.

## Credential and token handling
- Never store plaintext passwords, API secrets, service-role keys, or private signing keys in the repository or browser bundle.
- Use the identity provider's maintained SDK and recommended session storage/refresh behavior; do not invent a token format or roll your own password hashing.
- Use HTTPS in deployment. Avoid putting tokens in URLs, analytics, logs, screenshots, or error messages.
- Use short-lived access tokens and provider-managed refresh/rotation behavior where supported.
- Validate authorization on the server for every protected operation; hiding a button is not access control.
- Apply least privilege and database RLS. A public/anonymous client key is not a substitute for RLS.
- Add rate limiting, safe error messages, audit logging that excludes secrets, and account-recovery protections before production.

## What is still required before coding the live sign-in integration
The repository does not contain a Supabase project URL, public client key, database schema, or configured redirect URLs. These must be created in the owner's Supabase project and supplied through the hosting environment. Never paste a service-role key or database password into this repository or chat.

Implementation sequence:
1. Create a sandbox Supabase project and configure allowed redirect URLs.
2. Add a profiles table keyed to the authenticated user ID and enable RLS.
3. Add and test owner-only SELECT/UPDATE policies for profile rows.
4. Integrate the official Supabase client SDK for sign-up, sign-in, sign-out, and session restoration.
5. Add server-side verification for any privileged API route.
6. Test unauthenticated access, cross-user access, expired sessions, sign-out, and account recovery.
7. Only after independent security review should the project be considered for any broader use.

## Important boundary
This plan is not a banking, deposit-taking, investment, or payment implementation. Keep test data fictional and do not connect real money or financial accounts during this authentication prototype.
