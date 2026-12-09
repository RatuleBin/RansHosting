# RansHosting

RansHosting is a WordPress theme for managing hosting clients, services, billing, and renewal reminders.

## Find services in WordPress

Open **RansHosting → All Services** in the WordPress dashboard. Choose a client, service type, payment status, or renewal window, then click **Filter**. Filters can be combined (for example, select **Unpaid** and **Due within 45 days** to find upcoming invoices that need attention).

- **Expired** means the term ended before today in the site's timezone.
- **Due within 45 days** includes today and the date 45 calendar days from today.
- **No renewal date** includes services with a blank or missing term end date.
- **Unpaid** includes services with no saved payment status, matching the payment column.

Set the dropdowns back to their **All…** options and click **Filter** to clear them. Click **Term ends** or **Client** to change the sort order.

### WordPress smoke test

On a staging site, create services for two clients with paid, unpaid, and partial payments. Give them term end dates of yesterday, today, 45 days from today, and 46 days from today. Include a draft with no saved term date. Verify that each renewal filter returns the expected records, that payment and client filters narrow those results, and that the undated draft remains visible when sorting. Confirm the Clients screen and public portal are unaffected by the list filters.

## Renewals & Payments dashboard

Administrators can open **RansHosting → Renewals & Payments** for counts of overdue renewals, renewals due within 7 or 30 days, and unpaid services. Each card opens the corresponding filtered list of published services. Upcoming windows include today and the last day of the window; the 7-day count is also included in the 30-day count. Partial payments are not included in the Unpaid card and can be found using the **Partial** filter.

On staging, add published services due today and in 7, 8, 30, and 31 days. Check that each card matches the result total on its linked screen, including when the count is zero. Verify that drafts do not affect counts and that accounts without `manage_options` cannot open the dashboard.

## Bundle multiple items on one invoice

Edit a service and click **Add sub-service** in the **Sub-services** section to add separate hosting, domain, or email line items. Each line has its own type, plan name, billing cycle, email accounts, portal notes, term dates, and amount. The **Main Service Invoice, Dates & Payment** section totals the line items in one currency and holds the shared invoice number, payment status, and renewal payment link. Removing all line items restores standalone pricing. The main service end date still drives renewal filters and reminders; line-item dates do not schedule separate reminders.

On staging, add hosting at 1200.50 and a domain at 800.25. Save and reload to verify the total is 2000.75 in the editor, Services list, portal, and invoice. Remove both items and verify the standalone price returns. Also check that marking a bundled invoice paid uses its combined total.

The editor uses sub-service rows for plan details, email accounts, and portal notes. Existing standalone services still show their saved details until you add a sub-service. Adding rows does not delete the original standalone metadata.

## Portal caching

RansHosting marks portal responses private and non-cacheable. Client, service, and portal settings changes automatically request a homepage purge through WP Rocket or LiteSpeed Cache when available; multiple changes in one request queue one purge. Other integrations can use the `ranshosting_purge_portal_cache` action, which receives the portal URL.

After deploying this update, clear any existing page or CDN cache once. If a cache serves HTML before WordPress runs, configure it to bypass the portal URL, including its query-string variants; the theme cannot invalidate an independently managed host or CDN cache by itself. Static assets remain cacheable.

## Invoice branding and renewal policy

Invoices use the configured RansHosting logo, or the existing R badge if none is set. Client portal login details are withheld at 45 days before the main service end date and stay hidden after expiry; staff retain access. The main service end date is the invoice due date. If a balance is still due 30 calendar days after that date, the portal marks the service terminated and keeps the invoice and record visible. This is a calculated portal status: it does not suspend or delete anything at a hosting provider. The notice uses the WordPress site's calendar date.

## Consolidated outstanding invoice

On a client record, use **Outstanding balance invoice** to set its optional invoice number, payment instructions, and payment link. The client-specific portal displays an invoice for all outstanding published services linked to that client, including remaining balances on partial payments. It is a live summary, not a new charge or a replacement for the individual invoices. Totals are shown separately by currency; the single payment link is available only for a single-currency balance. Confirm and allocate payments manually against the individual services. The outstanding invoice is available only after sign-in.

## Client sign-in rollout

Create a WordPress Subscriber, then link its user ID under **Client portal account** on the matching client record. Signed-in clients see only published services linked to their client ID. Old access-key links no longer bypass sign-in. The portal still hides client login credentials starting 45 days before the main term ends.

## Renewal reminders for bundles

Automatic reminders for bundles use dated sub-services instead of the main service date. Standalone services still use the main date. Paid and demo services are skipped. Each email identifies the item and quotes the shared bundle balance, not a separate invoice. Successful stages are tracked per item and date; failed sends appear in the existing **Reminders & Settings** log and can be attempted again during the same reminder window. Bundled items without an end date do not receive reminders.

Choose **Main service term** under **Main Service Invoice, Dates & Payment** to set how far **Renew term** advances the main service. Each sub-service has its own **Service term** option. Available terms are 1 month, 3 months, 6 months, yearly, and every 2 years. Selecting a term does not overwrite existing dates.

The **Outstanding (BDT)** panel automatically converts USD, CAD, EUR, and GBP using daily ExchangeRate-API rates fetched by WordPress Cron. The dashboard keeps the last successful rates if a refresh fails and flags rates older than two days. Before the first refresh, configured manual rates are available as fallbacks; missing rates are disclosed. Under **Reminders & Settings**, click **Refresh exchange rates now** to fetch immediately. Your host must allow outbound requests to `open.er-api.com`. Individual invoices and payment links remain in their original currencies.

## Private portal

The portal requires WordPress sign-in. Staff use their existing accounts; clients need a Subscriber account linked from their client record. Public and access-key-only viewing are disabled. Set or reset passwords in WordPress, never in theme files. After deployment, purge existing page/CDN caches and verify the portal is excluded from caching before testing logged-out access.

Client share links are an exception to sign-in. Copy the signed link from a published client record or use **Copy link** on the staff dashboard. It opens only that client’s published services and invoices, never includes login credentials, and expires after about 30 days. Anyone who receives or forwards it can open it until it expires. Older unsigned links must be replaced. Keep shared portal HTML excluded from hosting and CDN caches.

Reminder emails distinguish upcoming, due-today, overdue, and final follow-ups. The final follow-up is eligible 21–29 days after expiry and is recorded as a separate stage. Emails include the invoice number and remaining balance, show a payment link only when configured, and route replies to the support address. The portal termination deadline uses the main invoice due date even for bundled reminders.
