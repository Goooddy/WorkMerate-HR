# WorkMerate HR · Employee portal prototype

A clickable prototype of the WorkMerate HR employee portal, built from the five **Role · Employee** pages in Figma, with sample data and no backend. It is for the team to test and give feedback; it is not the production build. See `CLAUDE.md` for the full brief.

The layout follows the device: a computer shows the desktop design (side menu), a phone shows the mobile design (bottom tabs). It can be added to a phone's home screen (PWA).

## Demo accounts

Every account uses the password **`Demo@2026`**. They are also listed on the sign-in screen; tap one to fill the form.

| Person | Email | Case |
| --- | --- | --- |
| Halima Bello (MCG-0187) | halima.bello@mcgeorgeconsulting.com | Confirmed staff, cooperative member, staff loan from January (main story) |
| Aisha Lawal | aisha.lawal@mcgeorgeconsulting.com | New staff: step-by-step onboarding, no payslips yet |
| Kunle Adebisi | kunle.adebisi@mcgeorgeconsulting.com | Improvement plan and a disciplinary outcome that affects pay |
| Tunde Bakare | tunde.bakare@mcgeorgeconsulting.com | Resigned, leaving 31/12: final settlement and pension |
| Zainab Ibrahim | zainab.ibrahim@mcgeorgeconsulting.com | Colleague asked to guarantee a car loan |
| Halima on Essentials | essentials.demo@mcgeorgeconsulting.com | Essentials plan: no loans or cooperative anywhere |
| Halima, loans with interest | interest.demo@mcgeorgeconsulting.com | Staff loans at 5% a year, reducing (E4 · 27). Opens on the loan form |
| New staff, sent back | sentback.demo@mcgeorgeconsulting.com | New-starter form already sent; HR sent back the passport photo to fix |

- The **first sign-in** of each account asks for a 6-digit text code (any 6 digits work) and the privacy notice. Later sign-ins go straight to Home.
- **Account activation** starts from "Open the invite email" on the sign-in screen. Halima's date of birth on file is 14/06/1994.
- **Approver decisions** (head of department, HR, payroll, MD, cooperative officer) are faked: a request she sends is decided about 20 seconds later, with a notification. The story already includes requests in other states (not approved, sent back) to open from Requests.
- **Offline:** turn the device's connection off to see the offline banner, saved payslips and offline clock-in.
- Five wrong passwords pause sign-in. Data is kept in the browser; signing out keeps it.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## How it's built

- React + TypeScript + Vite, React Router, `@phosphor-icons/react`, Inter.
- Design tokens from the Figma variables are in `src/styles/tokens.css` (light/dark, desktop/mobile modes).
- Sample data: `src/data/` (`people.ts` accounts and people, `story.ts` per-person figures, `requests.ts`, `notifications.ts`).
- Shared components: `src/components/ui.tsx`; navigation shell: `src/components/Shell.tsx`.
- **Adding other roles later:** add an account with its `role` in `src/data/people.ts` and its routes. Employee requests live in one shared store (`src/data/requests.ts`, `status` and `waitingOn`), so approver screens can act on the same requests and the employee sees the outcome.

## Reservations log

Things noticed while building, for the design owner (see `CLAUDE.md` section 10): `RESERVATIONS.md`.
