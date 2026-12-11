# SECURITY

- RLS on every table; staff checks via security-definer `has_role` / `is_staff`. Roles in a separate table.
- Inquiries inserted only server-side (service role) after Zod validation, honeypot and hashed-IP rate limiting.
- Settings writes go through an authenticated server function with Zod validation; RLS restricts to super_admin.
- No raw script fields in the CMS: GTM/GA4/Pixel/verification values must match strict regexes; tags are built from IDs.
- Blog bodies render a safe markdown subset; no HTML injection.
- Headers: nosniff, Referrer-Policy, Permissions-Policy, HSTS; CSP in production. Deviation: script-src uses 'unsafe-inline' instead of nonces because framework hydration scripts are inline; tracked for future nonce support.
