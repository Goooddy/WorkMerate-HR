# WorkMerate HR · clickable prototype, all roles

A clickable prototype of the WorkMerate HR employee portal, built from the five **Role · Employee** pages in Figma, with sample data and no backend. It is for the team to test and give feedback; it is not the production build. See `CLAUDE.md` for the full brief.

The layout follows the device: a computer shows the desktop design (side menu), a phone shows the mobile design (bottom tabs). It can be added to a phone's home screen (PWA).

## Demo accounts

Every account uses the password **`Demo@2026`**. The full list, by role, with links and what each login shows, is in the tester guide pack: https://claude.ai/artifact/3FwvavZwanEL8KmHMqoT9B (the sign-in screen no longer lists them).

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

### Heads of department

Built from the four **Role · Head of department** pages in Figma. A head of department has two workspaces: **Head of department** (Home, Approvals, Memos, Team, Team leave, Attendance, Hiring, Performance) and **My space** (their own Home, Leave and Requests). Switch from your name at the top (computer) or Me › Switch to My space (phone).

| Person | Email | Case |
| --- | --- | --- |
| Ngozi Eze, Head of Sales | ngozi.eze@mcgeorgeconsulting.com | Home, team, team leave, attendance, hiring, interview scorecard, Peace's probation review, Tunde's clearance, HR memo. HR and the MD approve what she sends |
| Ngozi, sent back | hod.sentback@mcgeorgeconsulting.com | HR sends back her probation review and her job requisition |
| Ngozi, not approved | hod.notapproved@mcgeorgeconsulting.com | The MD doesn't approve her job requisition |
| Bala Usman, Head of Operations | bala.usman@mcgeorgeconsulting.com | Halima's manager: 9 approvals (leave, time, overtime, loans, training, memo sign-off), delegation, Halima's appraisal, Fatima's transfer |
| Bala, not approved | ops.notapproved@mcgeorgeconsulting.com | The MD doesn't approve the transfer; HR changes one rating |
| Bala on Growth plan | hod.growth@mcgeorgeconsulting.com | No acting officer (delegation hidden) |

- What a head of department sends (probation review, requisition, appraisal, transfer) is decided by "HR" or "the MD" about 20 seconds later, with a notification and a toast.
- Decisions on Halima's loan and training requests show up in Halima's own account too (same browser).

### Managing Director (MD)

Built from the six **Role · MD** pages in Figma. The MD and the Executive Director are the two client super admins: they give second approvals (pay run, final settlement, grade change, loans, bank changes, requisitions, offers, transfers, memos, appeals, admin accounts), watch compliance, approve tender packs, set company rules and delegate memos, leave and letters. Story day Tuesday 22/12/2026. A texted code is asked on each new device (any 6 digits).

| Person | Email | Case |
| --- | --- | --- |
| Adebayo Okafor, MD | adebayo.okafor@mcgeorgeconsulting.com | Home, 4 waiting (pay run, Tunde's settlement, Sales supervisor requisition, Halima's transfer), memos, compliance, tender pack, support access, rules, admin users, delegation, My space |
| MD, everything open | md.backlog@mcgeorgeconsulting.com | Every MD decision still open (loan, advance, bank change, requisitions, offer, transfers, memos, leave, appeal, 3 admin accounts) to try each outcome |
| MD, NHF overdue | md.overdue@mcgeorgeconsulting.com | Saturday 26/12: NHF for November wasn't paid, so Compliance shows it overdue and he reminds Chidi |
| MD, own leave turned down | md.leaveno@mcgeorgeconsulting.com | His own leave (My space) is not approved by Olumide Bankole |
| MD of a group of companies | md.group@mcgeorgeconsulting.com | Enterprise and State plan: McGeorge Consulting Ltd and McGeorge EPC Ltd in one account. Company menu, group home and reports, add a company; each company has its own staff, pay, tax state and settings (`platform/src/screens/group`) |
| Olumide Bankole, Executive Director | olumide.bankole@mcgeorgeconsulting.com | The second super admin: the same second approvals, and the MD's own leave |

- With an MD login signed in on another device in the same demo room, HR's, payroll's and recruitment's second approvals and heads of department's own leave wait for the real decision instead of the 20-second stand-in.
- MD invite: /invite/md (date of birth on file 22/07/1971).

- The **first sign-in** of each account asks for a 6-digit text code (any 6 digits work) and the privacy notice. Later sign-ins go straight to Home.
- **Account activation** starts from "Open the invite email" on the sign-in screen. Halima's date of birth on file is 14/06/1994.
- **Approver decisions** (head of department, HR, payroll, MD, cooperative officer) are faked only when that approver isn't signed in: a request she sends is then decided about 20 seconds later, with a notification. The story already includes requests in other states (not approved, sent back) to open from Requests.
- **Offline:** turn the device's connection off to see the offline banner, saved payslips and offline clock-in.
- Five wrong passwords pause sign-in. Data is kept in the browser; signing out keeps it.

### Cooperative officer

Story day Monday 07/12/2026. A texted code on every new device (any six digits).

| Who | Email | What it shows |
| --- | --- | --- |
| Yetunde Bakare, cooperative secretary | yetunde.bakare@mcgeorgeconsulting.com | Halima's society loan and saving change, Musa Lawal's withdrawal, members, books, statements, setup. Requests an employee sends from their own login arrive here, and her answer goes back to them |
| Yetunde, the other requests | coop.more@mcgeorgeconsulting.com | A join, a withdrawal, two people leaving the society, Tunde leaving McGeorge, and a loan whose guarantor declined |
| Yetunde, November still open | coop.monthend@mcgeorgeconsulting.com | Send the schedule; finance sends it back about 20 seconds later; fix it, reconcile and close November |
| Chiamaka Okeke, treasurer | chiamaka.okeke@mcgeorgeconsulting.com | Pays Halima's loan and Tunde's savings, and decides Yetunde's own saving change |

### Company settings (HR admin)

Funke Adeyemi's login opens these from **Settings** in the side menu, or **Me › Company settings** on a phone. `hr.access@mcgeorgeconsulting.com` starts before Hauwa Sani's admin access and the auditor's invite were asked for (the MD approves); `hr.mdnotapproved@…` is the same with the MD declining. An HR officer (Tolulope) who opens `/hr/settings` is told it is closed to her.

### Compliance officer

Story day Wednesday 09/12/2026.

| Who | Email | What it shows |
| --- | --- | --- |
| Amaka Obi | amaka.obi@mcgeorgeconsulting.com | Remittances, certificates, the vault, the FCT Water Board tender pack (the MD approves about 20 seconds later, or from his own login), shared links, work injuries, insurance |
| Amaka, pack rejected | compliance.mdno@mcgeorgeconsulting.com | The MD rejects the pack the first time: change the accounts file and send it again |

In **Vault › Upload**, choosing a file over 10 MB shows the "too large" message.

### Auditor (read only)

Story day Tuesday 29/12/2026.

| Who | Email | What it shows |
| --- | --- | --- |
| Oluwaseun Adebayo, PKF | oluwaseun.adebayo@auditor.example | The audit log, staff records, pay runs, journals, receipts and audit packs |
| 7 days left | auditor.soon@auditor.example | The warning on the audit log, and asking for more time |
| Access ended | auditor.ended@auditor.example | What an auditor sees after 31/03/2027 |

### WorkMerate platform team

Story day Tuesday 22/12/2026.

| Who | Email | What it shows |
| --- | --- | --- |
| Tolu Adewale, support | tolu.adewale@workmerate.com | Client companies, setting up a client, plans, tax tables, tickets, and asking McGeorge for read-only access (the MD allows it) |
| Tolu, access declined | support.declined@workmerate.com | McGeorge declines the request |
| Emeka Nnaji, tax tables | emeka.nnaji@workmerate.com | Checks tax tables 2027.1: publish or send back |

### Candidate and verifier (no sign-in)

`/careers` lists every candidate and verifier page: applying (a file over 5 MB, no network), tracking by email link, the offer letter, accepting and the account invitation, an expired offer, the talent pool question, checking a letter (`/verify`) and opening a shared tender pack (`/shared/fct`). Withdraw the link as Amaka or the MD, and the pack stops opening.

## Several accounts at once (live demo rooms)

Every browser tab keeps its own account. Open `/sign-in` in a new tab to sign in as a second person, or use another device. Everyone signed in shares the demo story, so what one person sends or decides reaches the next person within about 2 seconds, with a pop-up and a bell notification, whichever page they are on. For example, Ngozi approves Kunle's hotel claim and Kunle's phone shows "approved by Ngozi Eze" straight away.

- Everyone starts in the shared room. For a private test, open `/room/<any-name>` (for example `/room/goodness`) on each device. Only devices in the same room share data.
- `/reset` clears the demo for every device in that room.
- A request goes to its real approvers in order: manager, HR, finance, payroll, MD, cooperative or guarantor. The rules are in `platform/src/data/live.ts`.
- A stand-in answers after about 20 seconds, but only for someone who isn't signed in anywhere in the room (`platform/src/screens/StandIns.tsx`). If someone later in the chain is signed in, the stand-in only covers the steps before them.
- A tab in the background checks for news every 10 seconds instead of every 2.
- Session details stay on each device: who is signed in, the workspace, theme and read notifications.
- Storage is Vercel Runtime Cache (`platform/api/sync.ts`): free on the Hobby plan, with nothing to set up, and rooms are kept for 30 days. If the sync service can't be reached, each device carries on alone.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in platform/dist/
```

The platform is in `platform/` and the public website is in `website/`. Both are npm workspaces with one lockfile here, so Vercel only updates the one a push to `main` changed. A change to a file in this top folder updates both, because Vercel treats it as shared. Working branches do not deploy.

## How it's built

- React + TypeScript + Vite, React Router, `@phosphor-icons/react`, Inter.
- Design tokens from the Figma variables are in `platform/src/styles/tokens.css` (light/dark, desktop/mobile modes).
- Sample data: `platform/src/data/` (`people.ts` accounts and people, `story.ts` per-person figures, `requests.ts`, `notifications.ts`).
- Shared components: `platform/src/components/ui.tsx`; navigation shell: `platform/src/components/Shell.tsx`.
- Downloads: `platform/src/docs/`. Each file is described once in `platform/src/docs/catalog/` and drawn by `pdf.tsx` or `make.ts`. Buttons call `download(key, arg)` (saves at once) and `review(key, arg)` (opens the review window, with Download inside).
- **Adding other roles later:** add an account with its `role` in `platform/src/data/people.ts` and its routes. Employee requests live in one shared store (`platform/src/data/requests.ts`, `status` and `waitingOn`), so approver screens can act on the same requests and the employee sees the outcome.

## Reservations log

Things noticed while building, for the design owner (see `CLAUDE.md` section 10): `platform/RESERVATIONS.md`.
