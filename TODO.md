# Multi-User ML Model Monitor — Implementation Tracker

## Goal
Each registered user has their own models & dashboard. Users sign up/login with email+password. Models are owned by an email (userId = email). Users see imported feature names on their models and can delete their own models. Admin UI stays password-based and unchanged.

## Steps
- [x] 1. Undo team collaboration feature (delete team schema, route, openapi entries, schema.sql tables)
- [x] 2. Add `users` & `sessions` tables to DB schema (email, password_hash, display name)
- [x] 3. Add `user_id` (email) column to `model_versions`
- [x] 4. Update `scripts/schema.sql` with new tables + user_id column
- [x] 8. Update OpenAPI spec (auth endpoints, delete model, userId field)
- [x] 5. Add auth middleware (`require-user.ts`) + auth routes (signup/login/logout/me)
- [x] 6. Scope model routes to logged-in user; add `DELETE /models/:id` with cascade
- [x] 7. Scope drift/latency/alerts/features/summary routes to user
- [x] 8b. Run codegen
- [x] 9. Build login/signup page + AuthContext; wire token into API client
- [x] 10. Add Delete button + show feature names on model cards
- [x] 11. Add logout + username display in layout
- [x] 12. Reset TODO.md roadmap; run typecheck & verify
