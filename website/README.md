# WorkMerate HR product website

The public pages for WorkMerate HR: Overview, Features, Compliance, Pricing and Book a demo. It is separate from the clickable platform in `platform/`. **Sign in** opens the platform.

## Run it

```
cd website
npm install        # installs for the whole repository
npm run dev        # http://localhost:3000
npm run build && npm run typecheck && npm run lint
```

| Page | Address |
| --- | --- |
| Demo copy of the WorkMerate homepage | `/` |
| Overview | `/products/hr` |
| Features | `/products/hr/features` |
| Compliance | `/products/hr/compliance` |
| Pricing | `/products/hr/pricing` |
| Book a demo | `/products/hr/demo`, or `/products/hr/demo?type=health-check` |
| Preview of the parent site changes | `/preview/existing-pages` |

Add `?simulate=failure` to the demo page to see what happens when a request can't be sent.

Addresses and switches are in `src/config.ts`. Wording is in `src/content/`. The parent site's menus are in `src/content/parent-site.ts`.

## Demo mode

`DEMO` in `src/config.ts` is `true`, so one link shows the whole route: `/` (a copy of the WorkMerate homepage with the new header and footer), then **Products**, **WorkMerate HR**, **Sign in** and the platform. The WorkMerate logo returns to `/`. Every other link shows but opens nothing.

Set `DEMO` to `false` for launch. Links to workmeraterp.com.ng, phone, email and social links work again, and `/` opens the product. The homepage copy (`src/app/page.tsx`, `src/content/home.ts`, `public/home/`) can then be deleted.

## How it joins workmeraterp.com.ng

- The slim bar on top goes to the parent home page, its contact page and the list of products. On a phone the same links are in the menu.
- Links to the parent site open in the same tab, and the footer has the parent site's own links.
- On the parent site, the main menu needs a **Products** menu and a **Pricing** menu. `/preview/existing-pages` shows both working, with the announcement bar, the banner for `/hr` and the line for `/pricing`. `src/components/MainSiteHeader.tsx` is the model for it.
- The product pages already use the path `/products/hr`, so page addresses stay the same when they move to the parent site. If the parent site forwards that path here instead, it must also forward `/_next`, `/logos`, `/shots` and the other files in `public/`.

## To do before launch

- [ ] Set `DEMO` to `false`.
- [ ] Set the agreed annual discount (`ANNUAL_DISCOUNT` in `src/content/pricing.ts`). 5% is a placeholder. The prices, calculator and wording follow it.
- [ ] Connect the demo form (`src/components/LeadForm.tsx`). **It only acts out sending. Nothing reaches sales.**
- [ ] Connect the newsletter box (`src/components/Newsletter.tsx`). It tells visitors that sign-up isn't open.
- [ ] Set the real letter-check address (`VERIFY_URL`). It uses the platform prototype for now. **Sign in** (`SIGN_IN_URL`) opens the platform's sign-in page; change it if the platform moves.
- [ ] Add article links for the three statistics (`STAT_SOURCES`). Check the figures against them.
- [ ] Get approval to show McGeorge Consulting Ltd in public sample screens.
- [ ] Add WorkMerate's LinkedIn address, then its icon in the footer.
- [ ] Set `INDEXABLE` to `true`. Search engines are kept out until then.
