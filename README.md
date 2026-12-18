# Adams Elementary PTA Website

The website for the [Adams Elementary School PTA](https://www.adamselementarypta.org) (Ballard, Seattle), live at
https://www.adamselementarypta.org since October 4, 2026, when it replaced the old Wix site. It's a fast static site in Adams
green and gold, built mobile-first with [Astro](https://astro.build).

- **Design docs:** [`designs/ANALYSIS.md`](designs/ANALYSIS.md) (audit of the old site) ·
  [`designs/PLAN.md`](designs/PLAN.md) (design system, sitemap, URL map) ·
  [`designs/DECISIONS.md`](designs/DECISIONS.md) (decisions for the PTA board)
- **Crawl of the old site:** [`designs/crawl/`](designs/crawl/)

## Run it locally

Requires Node.js 22.23.4 or newer.

```sh
npm install
npm run dev        # http://localhost:4321 with live reload
npm run build      # production build into dist/
npm run verify     # link-parity, accessibility and quality checks against dist/
npm run audit:contrast  # renders every page in Playwright's Chromium and checks text contrast; first run: npx playwright install chromium
npm run test:links # unit tests for the external-link (new tab + icon) rule
npm run test:menu  # tests the menu on iPhone (WebKit), Android and desktop (Chromium); first run: npx playwright install chromium webkit
npm run screenshot -- /big-give --width 375 --date 2026-10-23  # screenshot a built page (see scripts/screenshot.mjs)
npm run preview    # serve dist/ locally
```

## Updating content (no coding needed)

Most updates are one-line edits in `src/data/`:

| To change… | Edit |
|---|---|
| Announcement bar, and the dates for Spirit Wear, the Big Give, Fall Fest and after-school enrollment. Each date window turns the announcement, the home-page card and the Donate button on and off automatically, in Seattle time, with no rebuild needed. **Update the dates each year.** | `src/data/announcements.ts` |
| **Big Give amount raised:** change the one number `bigGive.raised` (for example `raised: 9_492.47,`). The home page card and the Big Give page both update from it. The community `goal` and `corporateMatchGoal` are next to it. | `src/data/announcements.ts` → `bigGive` |
| **Big Give pledge form (flyer PDF):** replace the file each year, keeping the same name | `public/big-give-pledge-form.pdf` |
| **New Family Packet (PDF):** replace the file when it's updated, keeping the same name | `public/adams-new-family-packet.pdf` |
| Exec board, every PTA email address, grade reps | `src/data/contacts.ts` |
| Bell times, address, principal, Tax ID, land acknowledgment | `src/data/site.ts` |
| The school year shown on directory and exec-board labels. **Update each summer**, and shift the grade-rep grade labels in `contacts.ts` to match. | `src/data/schoolYear.ts` |
| PayPal / Givebacks / Konstella / form / calendar / RSVP links | `src/data/links.ts` |
| Corporate matching employers (keep them alphabetical) | `src/data/corporateMatching.ts` |
| Moveathon sponsors (logo files go in `src/assets/images/sponsors/`) | `src/data/sponsors.ts` |
| Menu items | `src/data/nav.ts` |

### How dated content turns itself on and off

The Spirit Wear and Big Give items each have a date window in `src/data/announcements.ts`, such as
`window: { starts: '2026-10-01', expires: '2026-10-31' }`. Both dates are Seattle dates and both are included: the item
appears on `starts` and disappears after `expires`. Either can be left out (no `starts` means "from now", no `expires`
means "until further notice").

A window controls everything tied to that campaign:

| Window | What it switches |
|---|---|
| `spiritWear.window` | the Spirit Wear announcement and the home-page Spirit Wear card |
| `fallFest.window` | the home-page Fall Fest card, shown through the day of the event. Update its date, time, poster and window for next year's event. |
| `afterSchoolEnrollment.window` | on the home page, the "After-School Enrollment" news card (Homeroom sign-up and scholarship form) and the "After-School Programs" quick link. **Set new dates when enrollment reopens each year.** |
| `bigGive.window` | the Big Give announcement; on the home page, the Big Give card and hero button (outside the window, a "Support Adams all year long" card and a "Ways to give" button); and the header's **Donate** button (`/big-give` during the window, `/fundraising` otherwise) |

Every item is written into every page when the site is built. A small script on each page then checks today's date in
Seattle each time someone opens the page, and hides whatever is outside its window. So an announcement clears itself
on the morning after its `expires` date, with no rebuild or push. When no announcement is showing, the gold bar
disappears. A nightly rebuild (13:00 UTC, about 5–6 am in Seattle) also refreshes what visitors without JavaScript, and search engines, see.
To see how a page will look on a given day, build the site and run `npm run screenshot -- / --date 2026-10-23` (the image is saved in `screenshots/`).

To add a new announcement, add an entry to the `announcements` list in the same file with its own `window`. A one-off
event card on the home page works the same way: give it its own entry with a `window` in `announcements.ts` (see
`fallFest`) and put the card in `src/pages/index.astro` with `scheduled(window)`. Nothing is ever deleted
automatically. Remove one-off events once they're over, and update the yearly ones when you set up next year's dates.

Page text lives in `src/pages/<page-name>.astro`, one file per URL. Search the code for `TODO(PTA)` to find content
that needs a decision or a yearly refresh.

## Deploying

**The site is live at https://www.adamselementarypta.org** (launched October 4, 2026), hosted on GitHub Pages.

Every push to `main` runs `.github/workflows/deploy.yml`: build → `verify` → `test:links` → `audit:contrast` →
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
SITE_URL=https://winterfreshx.github.io SITE_BASE=/AdamsPTAWebsite npm run build
SITE_BASE=/AdamsPTAWebsite npm run verify && SITE_BASE=/AdamsPTAWebsite npm run audit:contrast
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
