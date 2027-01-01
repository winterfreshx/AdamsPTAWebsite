# Adams Elementary PTA Website

The website for the [Adams Elementary School PTA](https://www.adamselementarypta.org) (Ballard, Seattle), live at
https://www.adamselementarypta.org since October 4, 2026, when it replaced the old Wix site. It's a fast static site in Adams
green and gold, built mobile-first with [Astro](https://astro.build).

- **Design docs:** [`designs/ANALYSIS.md`](designs/ANALYSIS.md) (audit of the old site) ·
  [`designs/PLAN.md`](designs/PLAN.md) (design system, sitemap, URL map) ·
  [`designs/DECISIONS.md`](designs/DECISIONS.md) (decisions for the PTA board)
- **Crawl of the old site:** [`designs/crawl/`](designs/crawl/)

## Run it locally

Use Node.js 22.23.4 or newer and npm 9.6.5 or newer. From the repository root, install the locked dependencies and start Astro.

```sh
npm ci
npm run dev        # http://localhost:4321
```

### Check a change before publishing

Install the two Playwright browsers on first setup and after upgrading Playwright. Then run the same checks as [the deployment workflow](.github/workflows/deploy.yml).

```sh
npx playwright install chromium webkit
npm run build && npm run verify && npm run test:links && npm run audit:contrast && npm run test:menu
```

Rebuild after editing. The static checks, contrast audit, menu tests, screenshots and `npm run preview` all read the last build in `dist/`.
The browser checks cover rendered text contrast, mobile and desktop navigation, and narrow screens down to 320 pixels.

### Check links

- `npm run verify` checks root-relative links and their anchors, old Wix routes, links and emails carried over from the crawl, and external link markup. Keep [the original crawl](designs/crawl/) intact. Record intentional replacements in `ALLOW` in [verify-links.mjs](scripts/verify-links.mjs) with a reason.
- `npm run test:links` tests the code that adds new-tab behavior, icons and screen reader text. Neither command contacts outside sites.
- Open changed destinations from the preview. Check the final page title, organization and purpose after redirects. A successful response can still be an error page or a vendor homepage. For payments, forms and sign-ins, check the landing page without submitting anything.

## Updating content

Start with the files below. Page-specific text and some event labels live in `src/pages/<page-name>.astro`. Search for `TODO(PTA)` to find pending updates.

| To change… | Edit |
|---|---|
| Announcements, campaigns, school tours and home page events. Review the dates and links each season. | `src/data/announcements.ts` |
| **Big Give amount raised:** change the one number `bigGive.raised` (for example `raised: 9_492.47,`). The home page card and the Big Give page both update from it. The community `goal` and `corporateMatchGoal` are next to it. | `src/data/announcements.ts` → `bigGive` |
| **Big Give pledge form (flyer PDF):** replace the file each year, keeping the same name | `public/big-give-pledge-form.pdf` |
| **New Family Packet (PDF):** replace the file when it's updated, keeping the same name | `public/adams-new-family-packet.pdf` |
| Exec board, PTA inboxes, grade reps and class Facebook groups | `src/data/contacts.ts` |
| Bell times, address, principal, map link, Tax ID, land acknowledgment | `src/data/site.ts` |
| The school year shown on directory and exec-board labels. **Update each summer**, and shift the grade-rep grade labels in `contacts.ts` to match. | `src/data/schoolYear.ts` |
| Adams Hub, Homeroom, newsletter, PayPal, Givebacks, Konstella, forms and calendars | `src/data/links.ts` |
| Corporate matching employers and portals. Keep them alphabetical and use `note: 'Ask HR'` if no portal is confirmed. | `src/data/corporateMatching.ts` |
| Moveathon sponsors and Big Give supporter websites. Logos go in `src/assets/images/sponsors/`. | `src/data/sponsors.ts` |
| Header and footer menus | `src/data/nav.ts` |

### How dated content turns itself on and off

Edit [announcements.ts](src/data/announcements.ts) and deploy the change. The browser checks the Seattle date on each page load.
Both dates in `window: { starts: '2027-01-08', expires: '2027-02-03' }` are included. Omit either date to leave that end open.
Once deployed, the item appears and disappears on schedule. The nightly build refreshes the defaults for visitors without JavaScript and for crawlers.

| Setting | What to review |
|---|---|
| `spiritWear.window` | The announcement and home card share a deadline. Update the label and store link too. |
| `bigGive.window` | The announcement, home card and hero button promote the campaign. Donate switches from `/fundraising` to `/big-give` during the window. |
| `fallFest.window` | Update the home card, poster, volunteer link and the date written in the announcement text. |
| `schoolTours` | Sessions appear on the home page and Future Families. Check the home card’s date badge and the month mentioned in `prospective-families.astro` separately. |
| `generalMeeting`, `mathKangaroo`, `bookFair`, `familyDance` | Review the winter cards in `index.astro` for times, years and instructions. Math Kangaroo hides after the registration deadline. |
| `afterSchoolEnrollment.window` | Controls the Homeroom quick link and enrollment card with a scholarship form. Confirm the registration service before reopening these cards. |

The **After-School** menu always links to Adams Hub for registration, schedules and accounts. Its winter signup notice
(`after-school-winter-2027` in `announcements`) has its own expiration date. Changing the Homeroom window leaves the Hub notice and menu unchanged.

To add a notice, add an item to `announcements`. For a home card, apply `scheduled(window)` in `src/pages/index.astro`.
After a one-time event, remove its card, data and any links used only by that event. Keep recurring items for next year.

To preview a date change, build first and capture both sides of the boundary. These screenshots in `screenshots/` show the day before and the day the book fair and dance cards appear.

```sh
npm run screenshot -- / --date 2027-01-07 --full
npm run screenshot -- / --date 2027-01-08 --full
```

## Deploying

**The site is live at https://www.adamselementarypta.org** (launched October 4, 2026), hosted on GitHub Pages.

Work on a branch and merge through a pull request. Every push to `main`, a daily run at 13:00 UTC and manual runs trigger the same workflow. It runs build → `verify` → `test:links` → `audit:contrast` →
`test:menu` → deploy. A failing check stops the deploy, so the live site keeps its last good version. Dated content
(announcements, the Big Give card, the Donate button) switches over in visitors' browsers, so it doesn't depend on a rebuild.

### How it's hosted

| | |
|---|---|
| Host | **GitHub Pages**. The repo is public; *Settings → Pages → Source* = **GitHub Actions** |
| Custom domain | `www.adamselementarypta.org`, with **Enforce HTTPS** on (certificate covers `www` and the bare domain) |
| Redirects | `http://…`, `adamselementarypta.org` (without `www`) and the old preview `winterfreshx.github.io/AdamsPTAWebsite/…` all redirect (301) to `https://www.adamselementarypta.org/…` |
| Cost | Free. The only ongoing cost is the domain renewal at Wix. |

### The domain and its DNS (at Wix)

The domain was bought through Wix (registrar: Tucows) and its DNS stays at Wix (`ns14.wixdns.net`, `ns15.wixdns.net`).
It's paid through **August 15, 2028**. The Wix Premium site plan has been cancelled, but the **domain** stays in the
Wix account, so keep **auto-renew on** and a current payment method there, or it will lapse. It has **no email**: PTA
email addresses are `@adamselementary.org`, a different domain on Google Workspace.

Records set in **Wix → Domains → `adamselementarypta.org` → ⋯ → Manage DNS Records**:

| Type | Host | Value | Purpose |
|------|------|-------|---------|
| A | `@` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` | GitHub Pages |
| CNAME | `www` | `winterfreshx.github.io` | GitHub Pages |
| TXT | `_github-pages-challenge-winterfreshx` | (value from GitHub) | Verifies the domain in GitHub, so no one else's GitHub site can claim it |

Check them any time with `dig A adamselementarypta.org` and `dig CNAME www.adamselementarypta.org`.

**Undoing a bad change:** the old Wix site is gone (its plan was cancelled), so there's no Wix rollback. A deploy only
replaces the live site after every check passes, so a failed check leaves the last good version up. To undo a change
that did go live, revert its commit on `main` and the site redeploys.

**Domain root vs. sub-folder:** the build adapts on its own. CI asks GitHub Pages where the site is served
(`actions/configure-pages`) and passes that as `SITE_URL`/`SITE_BASE`. With the custom domain that's the domain root.
If the domain were ever disconnected, GitHub would serve the site under `/AdamsPTAWebsite/` on `winterfreshx.github.io`,
and the next deploy would build for that sub-folder with no code change. To test that variant locally:

```sh
(
  export SITE_URL=https://winterfreshx.github.io SITE_BASE=/AdamsPTAWebsite
  npm run build && npm run verify && npm run test:links && npm run audit:contrast && npm run test:menu
)
npm run build  # restore the default root build
```

### Optional: transferring the domain away from Wix

Not required, since the site works with DNS at Wix. If you do, transfer **after** the site has been stable for a while,
and set up DNS at the new provider **before** the transfer, so the site never goes down:

1. Pick a registrar (Cloudflare is at-cost and requires its DNS; Namecheap and Porkbun also work). Add the domain there and
   recreate the DNS records in the table above. On Cloudflare, set them to "DNS only" (grey cloud).
2. In Wix, change the domain's nameservers to the new provider's, and wait until the site loads normally.
3. In Wix, turn off the transfer (registrar) lock, turn off DNSSEC if on, and request the authorization (EPP) code. It's
   emailed to the domain owner. Don't change the owner's contact details first, which can trigger a 60-day lock.
4. Start the transfer at the new registrar with the code, pay (usually adds a year), and approve the confirmation emails.
   It takes up to about 5–7 days.
5. Turn on auto-renew at the new registrar, then remove the domain from Wix.

## Decisions for the PTA board

Website questions that need a board decision are tracked in [`designs/DECISIONS.md`](designs/DECISIONS.md), with
IDs D1, D2, … and the outcome of each. **None are open right now.** To raise a new one, add it there with the next ID and
mark the affected code with a `TODO(PTA) Dn` comment.
