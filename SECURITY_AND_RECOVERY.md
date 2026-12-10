# Security, backups, and recovery

## Secrets

- Store `GEMINI_API_KEY`, `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `VITE_SUPABASE_URL` in Vercel server environment settings. The Supabase publishable/anon key and UPI display settings are public browser configuration.
- Use ignored `.env.local` for local storefront configuration and `.env.example` as a template.
- Revoke the exposed Gemini key in Google AI Studio and review Gemini API usage and billing for its Google Cloud project. Store the replacement as `GEMINI_API_KEY` in Vercel’s server environment, remove any `VITE_GEMINI_API_KEY` setting, and redeploy. Previous commits can still contain the revoked key.
- Restrict Vercel production environment access to trusted administrators and rotate service-role/email keys immediately if exposed.

## Database and storage access

- Browser code uses the Supabase publishable/anon key. Row Level Security remains the boundary for customer data; the service-role key is only used by server API handlers.
- Customer order creation, line items, stock reservation, and coupon usage run in the `create_checkout_order` transaction. The checkout write restriction migration removes the legacy item policy and shopper access to the inventory and coupon helpers. The offline invoice policy authorizes authenticated admins for offline orders.
- Public custom-order and newsletter inserts go through rate-limited server endpoints.
- Admin API routes verify the Supabase access token and the `admin` role on the server.
- Payment proof storage must remain a private bucket with the 5 MB image MIME limits from the payment-proof migration. Only admins can read/delete proof objects; upload is allowed only for an eligible pending-payment order path, and the payment-submission RPC verifies the account or guest email before accepting the UTR/proof reference.
- Apply `supabase/migrations/20261023020000_phase6_security_hardening.sql` before deploying these server form endpoints. Review new policies/functions in Supabase after migration.

## Rate limits

Limits use a private database table and an atomic server-only RPC, so they work across serverless function instances. Current defaults:

- Contact form: 5 submissions per IP per hour.
- Custom order inquiry: 4 submissions per IP per hour.
- Newsletter signup: 8 per IP and 3 per email per hour.
- Public chatbot: 12 requests per IP per hour.
- Admin AI: 10 blog requests or 5 business-insight requests per admin per hour.
- Admin order emails: 30 per admin per hour; error-report endpoint: 20 per IP per hour.
- Newsletter campaigns: 3 sends per admin per 6 hours.

Rate-limit requests fail closed if the database or service-role configuration is unavailable. Review the limits against real usage before changing them.

## Error reporting

API failures are written as structured events to Vercel Function Logs; payment, email, form, and AI handlers return safe user-facing errors without returning provider credentials. Check Vercel logs using the route and time of the failed request, and check Supabase Logs for database/RPC errors. Do not include customer payment proofs, full addresses, or secrets in support screenshots. The project does not currently send errors to a separate monitoring vendor; configure one before relying on alerts.

## Backup and restore

1. Confirm the Supabase plan's automatic backup/PITR retention in the project dashboard. Free-plan projects should create manual logical exports on a regular schedule.
2. Create a dated backup outside this repository. Use an encrypted location with access restricted to the owner. Keep database dumps and customer uploads separate from public source control.
3. For a logical database export, install the Supabase CLI and PostgreSQL client tools, set `SUPABASE_DB_URL` securely in the shell, then run:

   ```powershell
   $backupDir = Join-Path $env:TEMP ("sereniquee-backup-" + (Get-Date -Format "yyyyMMdd-HHmm"))
   New-Item -ItemType Directory -Path $backupDir | Out-Null
   npx supabase db dump --db-url $env:SUPABASE_DB_URL -f (Join-Path $backupDir "roles.sql") --role-only
   npx supabase db dump --db-url $env:SUPABASE_DB_URL -f (Join-Path $backupDir "schema.sql")
   npx supabase db dump --db-url $env:SUPABASE_DB_URL -f (Join-Path $backupDir "data.sql") --use-copy --data-only -x storage.buckets_vectors -x storage.vector_indexes
   ```

4. Supabase database dumps contain Storage metadata, not the actual uploaded files. Separately export every required Storage bucket (including `upi-payment-proofs`) through the Storage S3-compatible endpoint using an approved client such as `rclone` or Cyberduck. Store the bucket files securely; they may contain customer payment evidence.
5. Test restoration at least quarterly in a separate Supabase project. Restore roles/schema/data following Supabase's backup/restore guidance, apply/verify migrations, recreate required Auth/Storage configuration, restore bucket objects, and check that product images and order proof references resolve. Never test by resetting production.
6. Record the backup date, project, migration revision, bucket list, and restore-test result in a private operations log.

Supabase's database backup documentation explains plan-based retention and that Storage objects are not included in database backups: [Database Backups](https://supabase.com/docs/guides/platform/backups). CLI export and restore details: [Backup and Restore using the CLI](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore).

## Release checklist

| Environment | Supabase target |
| --- | --- |
| Development | Local CLI stack `sereniquee-candles`, with the storefront URL `http://127.0.0.1:54321` when testing locally. |
| Staging | A separate active Supabase project is needed. Set `SUPABASE_STAGING_PROJECT_REF` to its ref and use its URL and publishable key in the staging storefront. |
| Production | `iecjokrpjplmrjnvneuh`. The previous project in `supabase/config.toml` is inactive. |

Use Supabase CLI v3 or later. For hosted targets, supply `SUPABASE_DB_URL` through deployment secrets with the project’s direct or session pooler connection string (port 5432). The wrapper displays the stage and project ref, verifies the connection string against the selected target, and defaults to a dry run. Use `--apply` after reviewing the pending migration list.

```powershell
npm run db:migrate -- development
npm run db:migrate -- staging
npm run db:migrate -- production
```

Production has dashboard-applied schema changes and a migration history that differs from this repository. Reconcile that history against the actual schema before running a production migration push. Validate the checkout restriction migration and run `scripts/verify-checkout.sql` using the local or staging SQL editor or `psql` with `ON_ERROR_STOP=1`. The script rolls back its fixtures. Use the staging storefront to smoke-test orders and invoices through the UI before release.

- [ ] Check the target and migration history, review the dry run, and apply only the reviewed migrations.
- [ ] Verify Vercel production settings: `VITE_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, and `GEMINI_API_KEY`; ensure no private key uses a `VITE_` prefix.
- [ ] Confirm `.env` is ignored and not included in the commit; rotate any key previously exposed in browser builds or Git history.
- [ ] Run `npm run build` and inspect deployment logs for API type/runtime errors.
- [ ] Smoke-test guest checkout with COD and UPI, UTR/proof submission, admin verification, quote email, and dispatch guard in a controlled test order.
- [ ] Smoke-test contact, custom inquiry, newsletter signup, admin AI, and chatbot; verify rate-limit errors are graceful.
- [ ] Confirm Vercel logs capture test failures and a recent backup exists before production changes.
