# Header & footer standard report (v1.0.9)

Site: Vozango (vetra.oxo1.com) · Run: 2026-12-16 · Measured in Chrome at 1440 / 1280 / 900 / 390px, light and dark.

## Summary

```
Header:        4 fixed · 2 missing
Footer s1:     5 fixed · 3 missing
Footer s2:     3 moved · 4 fixed · 0 missing · 1 extra
Bottom bar:    6 fixed · 1 removed
Spelling:      0 words
Not working:   0 links (184 internal header/footer links opened, none 404)
```

## Details

| # | Area | Item | Result | Detail | What the developer should do |
|---|---|---|---|---|---|
| 1 | Header | Search | Fixed, then changed back | Was widened to the standard box (magnifier · "Search" · `/`); on 2026-12-16 the site owner asked for an icon-only round button instead, matching the theme toggle. It still opens search. With it, the header fits at 1440px with full 24px tab spacing | — (owner's choice; differs from §1.1 item 8) |
| 2 | Header | Book a Demo | Fixed | Neutral grey outline → outlined pill in the accent colour (border + text), transparent inside | — |
| 3 | Header | Tab spacing | Fixed | ~14px between labels at 1440px → 20px at 1440px (compact step, 13px text), 24px on wider screens. Compact can no longer go below 20px | — |
| 4 | Header | Right-hand group spacing | Fixed | 14px → 12px between items | — |
| 5 | Header | Brand tagline | Missing | Logo + "Vozango" only, no tagline under the name | Add a tagline under the brand name |
| 6 | Header | Brand name at 1360–1499px | Missing | The site hides the "Vozango" wordmark at 1360–1499px to make room for the tabs, so at 1440px only the logo shows | Decide whether to shorten tab labels or the right-hand group so the name can show at 1440px |
| 7 | Footer s1 | Column balance | Fixed | Fixed 6-column grid with uneven column ends → groups flow left to right through the columns, split where needed (heading + first 3 links kept together, "View all →" kept with its last links). Columns now end within 14px at 1440, 10px at 1280, 19px at 900. 40px to the divider | — |
| 8 | Footer s1 | Link & heading size | Fixed | Links 14px medium, 30px pitch → 13px regular, 21px pitch. Headings 12.5px extrabold, 0.1em → 11px bold, 0.08em, with a divider + 24px accent line under each | — |
| 9 | Footer s1 | Group gap | Fixed | Now 36px between a group's last link and the next heading, everywhere | — |
| 10 | Footer s1 | Social icons | Fixed | 36px tiles, order Instagram · LinkedIn · Email · X · Facebook → 44px tiles, 10px radius, standard colours, order Facebook · Instagram · LinkedIn · X · Email, one row | — |
| 11 | Footer s1 | Follow Us heading | Fixed | "FOLLOW US" label added above the icons (part of the standard icon block) | — |
| 12 | Footer s1 | YouTube | Missing | No YouTube profile on the site | Add the YouTube URL to SOCIAL_BAR in src/data/site.ts |
| 13 | Footer s1 | Brand block (logo + name + tagline) | Missing | Left column starts with the intro sentence | Add the logo, name and tagline at the top of the left column |
| 14 | Footer s1 | Use Cases group | Missing | Related pages exist: /solutions/product-led-growth, /solutions/churn-prevention, /solutions/fraud-detection … (header Solutions menu "Use cases") | Add a Use Cases group if wanted |
| 15 | Footer s2 | Products & Solutions | Moved | Four one-link groups (Products, Services, Solutions, Industries) → one group "Products & Solutions" | — |
| 16 | Footer s2 | Engagement & Reporting | Moved | Two groups (Engagement, Reporting) → one group "Engagement & Reporting" | — |
| 17 | Footer s2 | Column layout | Moved | 6 auto-balanced columns → the standard 5 columns with fixed breaks (About Us / Business / Engagement & Reporting / Customer Ecosystem / Corporate Ecosystem at the top) | — |
| 18 | Footer s2 | Deals | Fixed | Only live + next 3 deals were shown → all 20 deal pages in the standard order, "Live deals" pill kept, "See all offers →" after the full list | — |
| 19 | Footer s2 | Group style | Fixed | Same sizes as section 1: 11px headings with a divider + accent line, 13px / 21px links, 32px between groups | — |
| 20 | Footer s2 | Bottom space | Fixed | 64px → 48px from the longest column to the bottom bar | — |
| 21 | Footer s2 | Column ends | Fixed | With fixed breaks, columns end up to 136px apart (column 4 has 22 links, column 5 has 28). The standard fixes these breaks when all 16 groups are present | — |
| 22 | Footer s2 | Main Website (Home, Canonical Domain) | Extra | Not in the standard; kept, placed after Deals | Remove if not wanted |
| 23 | Bottom bar | WE ACCEPT label | Fixed | Added in front of the card badges; row centred | — |
| 24 | Bottom bar | Four links | Fixed | Order → Privacy Policy · Terms and Conditions · API Integration · Sitemap, separated by "·"; label "Terms & Conditions" → "Terms and Conditions"; 13px regular. All four pages exist (/legal/privacy, /legal/terms, /sdks, /resources/sitemap). /api-integration and /api-integrations now redirect to /sdks | — |
| 25 | Bottom bar | Row height | Fixed | ~18px / 24px above and below → 14px; rows now ~60px and ~45px | — |
| 26 | Bottom bar | Phone order | Fixed | Stacked rows now show the links first, then Made with mengo.si | — |
| 27 | Bottom bar | Security | Removed | Not part of the bottom bar. Still linked in footer s1 → Legal & Compliance | — |
| 28 | Bottom bar | Copyright line | Fixed | Added on the left at the owner's request: `© {current year} Vozango. All rights reserved.`, year from the current date | — |
| 29 | Bottom bar | Background | Fixed | Own tinted band (card-2 / #050514) → transparent, so the cards row and bar sit on the footer's own surface (site footer and /landing_page) | — |

Checked and OK (not listed one by one): header order Home · About · Features · SDKs · Analytics · Docs · Resources · Pricing · Contact Us · Book A Demo · Search · theme · Sign In · Get Started; theme toggle switches; Search opens; footer s1 Recognition badge, Landing Page / Pricing / Fair Price Guarantee in Company & Community, no Talk to Sales / Sign In buttons; footer s2 all 16 groups with all 120 standard links ("Corporate Ecosystem" = Corporate & Governance, "Deals" = Live Deals, site wording kept); 6 standard card badges in order; Made with mengo.si spelled correctly and centred; no "All N Pages" group buttons on the site; no horizontal overflow at 1440 / 900 / 390px.

Not checked in a browser: whether the floating buttons (offers, chat, scroll-to-top) cover the bottom bar. The code already lifts them above `[data-footer-bar]`, and nothing in that logic was changed.
