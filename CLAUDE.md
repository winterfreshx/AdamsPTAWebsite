# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static Astro site for the Adams Elementary School PTA (Seattle), live at https://www.adamselementarypta.org since October 4, 2026. It replaced the PTA's old Wix site, which is now gone. `designs/` has the old-site audit (`ANALYSIS.md`), the design intent, sitemap and URL map (`PLAN.md`) and the PTA board's decisions (`DECISIONS.md`). The finished build checklist and the October 2026 cleanup notes were removed in December 2026 and are in git history. `designs/crawl/` is a snapshot of the old Wix site (one extract per page plus `external-links.txt`). The verify script reads it, so don't delete it.

## Commands

Use Node ≥ 22.23.4 and npm ≥ 9.6.5 (Astro 7). Run commands at the repository root.

```sh
npm ci            # install versions from package-lock.json
npx playwright install chromium webkit  # first setup and after Playwright upgrades
npm run dev       # dev server, http://localhost:4321
npm run build     # static build → dist/
npm run verify    # static checks on dist/; run after build
npm run audit:contrast  # rendered-color WCAG check of every page in Playwright's Chromium
npm run test:links # unit tests for the external-link rule (src/lib/external-links.mjs), no browser
npm run test:menu # menu + mobile layout tests in WebKit (iPhone) and Chromium
npm run screenshot -- <path> [--width 375] [--date 2026-10-23] [--selector .css] [--full] [--out f.png]  # PNG of a built page, optionally on a given Seattle date; default output screenshots/
npm run preview   # serve dist/ (Astro 7 runs it as a daemon; stop with `npx astro preview stop`)
```

## Verifying changes

Before calling any change done, run all five, in order, and fix every failure:

```sh
npm run build && npm run verify && npm run test:links && npm run audit:contrast && npm run test:menu
```

CI runs the same sequence before every deploy. Production is the domain root, so the plain commands above match it. The
sub-folder variant (`SITE_BASE=/AdamsPTAWebsite`, plus `SITE_URL=https://winterfreshx.github.io` for the build) only
applies if the custom domain is ever disconnected, but the base-path code still has to keep working.

Tests are standalone Node scripts. There is no lint command. `scripts/verify-links.mjs` fails if any of these break:
- every outside link and email from the Wix crawl still appears in `dist/` (anything deliberately removed must be added to the `ALLOW` map, with a reason)
- every old Wix URL has a page or redirect
- root-relative paths and their fragments resolve (check bare `#fragment` links separately)
- every `<img>` has `alt`
- each page has exactly one `<h1>`, a unique `<title>` and a meta description
- no words are glued to inline links
- the brand color pairs meet WCAG AA contrast
- external links follow the new-tab, icon and screen reader rules below

`scripts/test-menu.mjs` tests the navigation menu in real browser engines: WebKit iPhone 15 and iPhone SE (320px), Chromium Pixel 7 and Chromium desktop.
- **Mobile menu** (on `/` and `/about-our-pta`, opened from mid-page): the header fits and stays pinned with its eagle visible; the menu fills the screen below the header and shows several links; opening it doesn't move the page and the last link can be scrolled to; closing it (button or Escape) unlocks scrolling at the same position and the header is still sticky; links navigate, and a same-page link (PTA Calendar → `/#calendar`) closes the menu and scrolls to the section.
- **Every page** fits a 320px screen with no sideways scrolling, and no button or flex link splits its text into side-by-side columns.
- **Desktop dropdowns:** click opens one group at a time, Escape closes, a click after hovering keeps it open, and every same-site menu link opens a real page. The Adams Hub links are external and skipped by the navigation test.

Run it after **any** change to the header, nav, layout, global CSS or page content, since long text can widen a page at 320px. Keep these rules in the script:
- **Test in WebKit.** Safari (iPhone) behaves differently from Chrome here, so desktop Chrome checks alone are not enough.
- **Tap at screen coordinates.** Playwright's element `tap()`/`click()` scrolls the page first, which hides scroll bugs.
- **Wait on conditions, never fixed delays** (`waitForFunction`, and `settle()` waits for finite CSS animations, capped at 2s).

The five sections run in parallel, each in its own browser, with results printed in a stable order. Shared script code is in `scripts/lib/`: `serve-dist.mjs` is the GitHub-Pages-like static server used by `test-menu.mjs`, `audit-contrast.mjs` and `screenshot.mjs`, and `site.mjs` gives those scripts and `verify-links.mjs` the `dist/` path, `BASE` (from `SITE_BASE`) and `listPages()` (the built pages minus redirect stubs, as URL paths).

`scripts/audit-contrast.mjs` checks the colors the browser actually renders. It loads every page at 375 and 1280 px and compares each text element's color with the background painted behind it. Text over a gradient or image with no solid base color is skipped, so give such sections a solid fallback color (`AUDIT_VERBOSE=1` lists the skipped elements). It waits for the site's own stylesheets and fonts, not the full load event, so a slow third-party embed (the home page's Google Calendar) can't fail a deploy.

## Architecture

- **URLs must match the old Wix site exactly.** `astro.config.mjs` uses `build.format: 'file'` and `trailingSlash: 'never'`, so `src/pages/about-our-pta.astro` builds to `/about-our-pta.html` and is served at `/about-our-pta`. Page filenames are those exact slugs (including oddities like `reader-board-request-1`). Retired Wix URLs live in the `redirects` map in the config. `/donationthanks`, `/biggivethanks`, `/readerboard-confirmation` and `/pno-confirmation` are PayPal/Konstella return URLs and must not be renamed.
- **`noindex` pages are listed twice.** Each has `noindex` set on its layout, and the `NOINDEX` list in `astro.config.mjs` also has to include it so the sitemap leaves it out.

### Content and links

Use `src/pages/*.astro` for page copy and layout. Put shared data in `src/data/` and edit the owning record when changing a URL.

| File | Owns |
|---|---|
| `links.ts` | Shared service URLs (payments, membership, forms, newsletters, calendars, Konstella, Adams Hub and Homeroom) and the `mailto()` helper |
| `contacts.ts` | PTA inboxes, board, grade reps and class Facebook groups |
| `schoolYear.ts` | Directory, board and About year labels. Update grade assignments separately in `contacts.ts`. |
| `site.ts` | School details, map URL, bell times, Tax ID, new family PDF and land acknowledgment |
| `nav.ts` | Shared header and footer menus and the scheduled Donate link |
| `corporateMatching.ts` | Alphabetical employer list, giving portals and notes |
| `sponsors.ts` | Moveathon sponsors and Big Give supporters, including logos and URLs for `LogoGrid` |
| `announcements.ts` | Announcements, campaign and event details, date windows and Big Give amounts |

Use `<EmailLink to={inbox.treasurer} />` for email links. It accepts a subject, body and optional slot for custom text. Use `mailto()` when a data structure needs an href string.

**When changing destinations**, build and inspect the resulting links. Neither `verify` nor `test:links` checks remote availability.
Follow redirects and confirm the organization, campaign and page purpose. A vendor homepage can return 200 for a retired portal.
A sign-in or bot challenge alone does not establish that a URL is broken. Preserve payment identifiers and referral parameters.
Use the existing `note: 'Ask HR'` pattern for a confirmed dead employer portal with no verified replacement.
Keep `designs/crawl/` unchanged. For a retired Wix destination, add a narrowly scoped entry and reason to `ALLOW` in `scripts/verify-links.mjs`.
Check the new destination separately because that exception only accounts for the old URL.

### Scheduled content

- Use `scheduled(window)` from `src/data/schedule.ts` and `scheduled(window, { invert: true })` for its fallback. Both bounds are optional, inclusive Seattle dates. Use `seattleToday()` for comparisons. The build sets initial visibility and `BaseLayout` recalculates it on each page load. `AnnouncementBar` collapses via CSS `:has()` when every item is hidden.
- Reuse campaign windows for related announcements and home cards. `donateCta` also uses `bigGive.window`. Use `scheduledHref()` only for internal paths.
- The permanent After-School menu targets the separate Adams Hub site. The Hub signup announcement has its own window. `afterSchoolEnrollment.window` controls only the Homeroom cards on the home page. Confirm the enrollment service before reactivating them.
- `schoolTours.sessions` and its window are shared by `index.astro` and `prospective-families.astro`. Check the home date badge, page copy and fallback badge when changing dates. Other event cards can contain literal years and times. Check the intended expiry, especially for registration deadlines before an event.
- Keep recurring campaigns and tours. Remove finished one-off notices, cards, data and unused links together. Preview dates on either side of a window using `npm run screenshot -- / --date YYYY-MM-DD --full` after building.

### Rendering and navigation

- **`[hidden]` is global `display: none !important`** (in `global.css`), so scheduled and toggled elements hide even when a component sets `display`.
- **Layouts:** `BaseLayout` has the page head and SEO tags, the announcement bar, the header and the footer. `MessageLayout` wraps it into a centered eagle-and-message page, used for the thank-you pages, the directory info pages (both through `DirectoryMoved.astro`) and the 404. Inner pages start with `PageHero`.
- **Styling:** design tokens (the green and gold scales, type and spacing) and shared classes (`.btn`, `.card`, `.section`, `.grid-*`, `.split`, `.steps`, `.check-list`, `.callout`) are in `src/styles/global.css`. Use those before writing page-scoped `<style>`. Cards and buttons are CSS classes, not components; the exception is `ActionCard.astro`, a whole-card link with an icon (optional `window` to schedule it, `file` for a PDF on this site, which gets a download icon and opens in a new tab), used for the home-page quick links and on /fundraising. Icons come from `Icon.astro`, a fixed set of inline SVGs; to add one, add a path to its `paths` map.
  A card's icon takes `class="card-icon"`; wrap icon + `<h3>` in `.card-head` to put them side by side.
- **JavaScript is a progressive enhancement.** The desktop dropdowns are `<details>` elements. On hover devices, hovering opens them and a mouse click won't toggle an open one shut (keyboard activation still toggles). The mobile menu's `<noscript>` fallback in `BaseLayout` shows it inline and makes the header non-sticky below 1000px. The only scripts are the header menu, the schedule script, and the corporate-matching search and copy button.
- **Big Give progress** has one source: `bigGive.raised` in `announcements.ts`, rendered only through `components/BigGiveProgress.astro` (`size="compact"` on the home card, `"feature"` on /big-give). Don't compute or display the raised amount anywhere else. The headline goal is the community `goal`; `corporateMatchGoal` is shown as a secondary note.
- **Money** is formatted with `usd()` from `src/lib/format.ts` (whole dollars without cents, otherwise two decimals).
- **Images** go in `src/assets/images/` and are rendered with `astro:assets` `<Image>`. `eagle-logo.png` is the transparent brand eagle, used in the hero, the header, the footer, the favicon and the OG image.
- **Header and mobile menu rules (learned from an iPhone bug):** never put `backdrop-filter`, `filter` or `transform` on `.site-header`. In Safari they trap the `position: fixed` mobile menu inside the header, which showed one row on iPhone. Put the menu's scroll lock on `<body>` (`body.menu-open`), never on `<html>`. Overflow on `<html>` makes `<body>` its own scroll box and the sticky header stops sticking. Links get `overflow-wrap: anywhere` (in `global.css`), so long URLs and emails don't make 320px phones scroll sideways. Other long unbroken text (a code, an ID) needs its own `overflow-wrap: anywhere`, like the home page's `.invite-code`.
- **External links are handled by middleware.** `src/middleware.ts` runs on every page, both in `npm run dev` and when the static build pre-renders. It applies `markExternalLinks()` from `src/lib/external-links.mjs`:
  - **What every link to another site gets:** `target="_blank"`, plus `noopener noreferrer` added to `rel` (existing rel tokens are kept), and the external-link icon. A trailing arrow is swapped for the icon; otherwise the trailing text becomes one `.ext-label` and its last word + icon are kept together in `.ext-nowrap` (for a word over 12 characters, like a domain name, only its last 4 characters, so the rest can still break on a 320px phone), so flex buttons don't split into columns and the icon never wraps alone.
  - **Screen readers:** "(opens in a new tab)" as hidden text, or appended to `aria-label` when the link has one. Icon-only links get the announcement but no visible icon.
  - **Left alone:** script, style, template, textarea and comment regions.
  - **In pages, write plain `<a href="https://…">`** and don't add `target`, `rel` or the icon by hand.
  - **To keep a link in the same tab, add `data-same-tab`** (or an explicit `target` other than `_blank`).
  - **`scheduledHref()` only accepts same-site paths:** the browser swaps its href after render, but the new-tab decision is made at render time.
  - **What checks it:** `verify` check 9.8 uses the same `isExternalHref()`/`siteHosts()` rule and fails on any external link missing a piece. `test:links` covers the edge cases.
  - **Keep it as middleware:** don't move it back into an `astro:build:done` integration. Build hooks never run in the dev server, which is how it was first shipped and why it didn't work locally. (`integrations/base-path.mjs` is build-only on purpose, since the dev server has no base path.)
- **The site works at a domain root or in a sub-folder.** `SITE_URL`/`SITE_BASE` env vars set Astro's `site`/`base` (CI gets them from `actions/configure-pages`; locally they default to the real domain at its root). Source code always writes root-relative links (`/about-our-pta`); `integrations/base-path.mjs` prefixes the base into the built HTML after each build, including `data-href-in`/`data-href-out`, meta-refresh redirects and same-site absolute URLs. Code that *compares* the current URL must use `sitePath()` from `src/lib/paths.ts`, and code that builds an absolute URL must use `withBase()`. `verify` and `audit:contrast` read `SITE_BASE` too; `verify` fails on any root-relative link missing the base, and the audit fails if the stylesheet didn't load.
- **`compressHTML: false` is deliberate.** With compression on, Astro removed the whitespace before inline links. Don't turn it back on.

## Content conventions

- Search for `TODO(PTA)` to find content waiting on a PTA decision. Decisions for the PTA board are tracked in `designs/DECISIONS.md` (none open right now; D1–D6 are resolved and recorded there), and the README links to it. New ones get the next ID (D7…), are never renumbered, and are marked in code with `TODO(PTA) Dn`. `designs/PLAN.md` §8 has the defaults originally taken for D1–D6. Don't invent names, dates or addresses to fill those gaps.
- **Hosting:** GitHub Pages, deployed by `.github/workflows/deploy.yml` (the repo is public; Pages source = GitHub Actions; `public/CNAME` should match the domain configured in Pages). Every push to `main` deploys to production after the checks pass, plus a daily rebuild at 13:00 UTC and manual dispatch, so treat `main` as live: make changes on a branch and merge them through a pull request. The domain and its DNS stay at Wix (the Wix site plan is cancelled; only the domain remains there): A records → GitHub's IPs, `www` → `winterfreshx.github.io`. The record list and the optional domain transfer are in the README under Deploying. There is no Wix site to roll back to; undo a bad change by reverting it on `main`.
- The repo lives under `~/Documents`, and iCloud sync has created `* 2.*` duplicate copies of files before. Astro builds duplicate pages as real routes, so stage files explicitly rather than with `git add -A`.
