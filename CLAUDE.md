# WorkMerate HR · Employee portal · clickable prototype brief

For: Claude Code, and the team reviewing what it builds
Written: 06/12/2026 · Design owner: Goodness Ayano
Scope: **the employee portal only**, as a clickable prototype with sample data. This is not the production build.

> Tip: save this file as `CLAUDE.md` in the root of the prototype repo. Claude Code then reads it at the start of every session.

> **More roles:** the head of department brief is in the project files, and the HR manager brief is in `docs/hr-manager-brief.md`, and the recruiter and hiring manager brief is in `docs/recruiter-brief.md`. Everything in this brief still applies to them unless their brief says otherwise.

> **Where the code is:** the platform is in `platform/` (`platform/src`, `platform/api`, `platform/public`, `platform/RESERVATIONS.md`) and the public website is in `website/`. Paths such as `src/data/story.ts` in this brief are inside `platform/`. Add packages with `npm install <name> -w platform` (or `-w website`), and keep one lockfile, at the top.

---

## 1. What we're building, and what we're not

**Building:** a clickable prototype of everything an employee can do in WorkMerate HR, on a phone (360 px) and on a computer (1440 px). Use it to test the flows with the team and with real staff before the real build.

**Not building:**
- No backend, real sign-in, payroll engine or database. Everything runs on the sample data in section 6.
- No approver portals. The head of department, HR, payroll, MD and cooperative officer come later. When an employee's request waits on someone else, the prototype fakes their decision (section 5).
- No native app. The product is a **progressive web app (PWA)**: one responsive site that can be added to the home screen.
- No local-language labels. That feature was removed from the PRD.
- No memo writing for employees. Memos are read-and-respond only: circulars, queries and outcomes.

The real product is planned on Odoo Community 18 with custom modules (PRD v1.1). Treat this prototype as throwaway: keep it simple, and don't build for the backend.

---

## 2. Where the truth lives

| What | Where | Use it for |
| --- | --- | --- |
| **Figma file** | https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR | Every screen, state, word and number. **Figma wins on layout, wording and figures.** |
| PRD v1.1 | https://docs.google.com/document/d/1C4A0QuotRCLg1gLfcp8ry1-Ya18q0t2nek_NspZNUwo/edit | Why a feature exists and what the rules are (requirement IDs such as LON-02) |
| Walkthrough doc | https://claude.ai/artifact/LE4zxR1p4AhtLZdQxSNg7W | Plain-English route through the employee portal, linked to the Figma sections |

**Which Figma pages to build from:** the five **"Role · Employee"** pages. Each one is laid out by where the employee taps. Every Figma **Section** is one flow, named by where it starts (for example "Home › Quick links › Request leave"). Inside each Section, screens sit in step order as **pairs**: the phone screen, then the computer version beside it. The caption above each screen reads `step · screen ID · what happens · phone/computer`.

Frame names follow `E3 · 02 Request leave · Mobile` / `· Desktop`. Screen letters: S shared, E employee, X candidate (new starter). The "Flow ·" pages are the design source. The portal pages are copies laid out for you, so don't build from both.

**Components and tokens** are on the pages at the top of the file. Icons are on the "Icons" page (node 43:18). The "Icon meanings" sheet is node 403:287412.

### How to read Figma (Figma MCP)
1. Work **one Section at a time**, in the order of section 4.
2. For each screen pair, call `get_design_context` on the phone frame and on the computer frame. Then call `get_screenshot` on both to check your result against them.
3. Call `get_variable_defs` once at the start and turn the tokens into CSS variables. Figma's code syntax is already CSS, for example `var(--gap-sm)` or `var(--size-control-md)`.
4. Build shared components first, then screens. Many screens reuse the same rows, cards, alerts and sheets.
5. If Figma and this brief disagree, follow Figma and log it in section 10.

---

## 3. Suggested setup

The team can change this. It's a sensible default for a fast prototype.

- **React + TypeScript + Vite**, React Router for screens.
- **Styling:** CSS variables from the Figma tokens, light and dark modes. Plain CSS modules or Tailwind mapped to those variables.
- **Icons:** `@phosphor-icons/react`. This is the same library the designs use. Use only the icons in section 7.
- **Font:** Inter. Turn on tabular figures (`font-variant-numeric: tabular-nums`) for every amount, date, time, ID and count.
- **PWA:** `vite-plugin-pwa`, with a manifest, an app icon and an offline cache of the shell and saved payslips.
- **Hosting:** a static deploy (for example Vercel), so the team can open it on their own phones.
- **State:** in memory, plus `localStorage` for the prototype controls and "Save and finish later".

---

## 4. Screen map (build order)

Links open the Section in Figma. Each Section holds the full flow on phone and computer, including its outcomes: done, rejected and returned.

### Navigation
- **Phone:** bottom bar with five tabs: **Home · Leave · Payslips · Requests · Me**. It shows only on those five tab screens. Any screen opened from a tab has a back arrow in the top bar and no bottom bar.
- **Computer:** the "My space" side menu: Home, Memos · *My time:* Leave, Clock in, Requests · *My pay:* Payslips, Loans & cooperative, Expenses, Contribution passport · *My file:* Letters, My profile · *My growth:* Appraisals, Training. Copy the exact order and grouping from the Side nav component in Figma (My space variant). The active item uses the filled icon in green. The others use the regular icon in grey.
- **Computer sub-pages** have a "← parent" link above the page title. Every result screen has a way back. No screen is a dead end.

### Page 1 · Getting in, Home and Leave
| Flow | Figma |
| --- | --- |
| Activate your account (from the invite email) | [316:156073](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-156073) |
| First sign-in after activation | [342:172119](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=342-172119) |
| First sign-in › Add to home screen and turn on notifications | [387:72273](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=387-72273) |
| New starter › Fill in your details, step by step | [387:72559](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=387-72559) |
| New starter › Stop and carry on later | [387:73515](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=387-73515) |
| New starter › BVN name doesn't match | [387:73725](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=387-73725) |
| New starter › HR sends one thing back | [387:73994](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=387-73994) |
| Sign in | [316:156373](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-156373) |
| Wrong password | [316:156831](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-156831) |
| Forgot password | [316:157478](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-157478) |
| Signed out after 15 minutes of no activity | [316:157915](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-157915) |
| Opening a page she can't use | [368:87100](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-87100) |
| Home › Clock in | [316:159550](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-159550) |
| Home › Clock in › First time: allow location | [342:173418](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=342-173418) |
| Home › Clock out and ask for overtime | [316:161320](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-161320) |
| Home › Clock in › See all my times | [324:150646](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=324-150646) |
| Home › To do › Read and confirm a circular | [316:162348](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-162348) |
| Home › To do › Circular: ask HR a question instead | [316:163286](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-163286) |
| Home › To do › Follow her bank change | [316:164498](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-164498) |
| Home › Leave left card | [316:165634](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-165634) |
| Home › Last pay card | [316:166473](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-166473) |
| Home › Quick links › Request leave | [316:169872](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-169872) |
| Home › Quick links › Request a letter | [316:171829](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-171829) |
| Home › Quick links › Loans | [316:176048](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-176048) |
| Home › Quick links › Loans › Partner lender | [351:204997](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=351-204997) |
| Home › Quick links › Cooperative | [316:177260](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-177260) |
| Home › Bell (notifications) | [316:178376](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-178376) |
| Home on the Essentials plan (no loans or cooperative) | [371:140380](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=371-140380) |
| Leave › Request leave | [316:181854](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-181854) |
| Leave › When there's nothing to show yet | [316:182644](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-182644) |
| Leave › See how annual leave adds up | [368:87148](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-87148) |

### Page 2 · Payslips and Requests
| Flow | Figma |
| --- | --- |
| Payslips › Open a payslip | [316:183483](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-183483) |
| Payslips › December payslip (leave allowance) | [371:139858](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=371-139858) |
| Payslips › January payslip (rent relief, NHF stopped, loan starts) | [371:140124](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=371-140124) |
| Payslips › Tax paid this year › See summary | [316:184332](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-184332) |
| Payslips › Tax summary › Claim rent relief | [368:87333](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-87333) |
| Payslips › No payslips yet (new staff) | [316:184540](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-184540) |
| Payslips › Offline: saved payslips | [368:87643](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-87643) |
| Requests › Open a request in the list | [316:186327](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-186327) |
| Requests › New request › Leave | [316:190108](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-190108) |
| Requests › New request › Loan or salary advance | [316:193234](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-193234) |
| Requests › New request › Loan › Choose a loan type (car loan) | [368:87771](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-87771) |
| Requests › New request › Loan › Car loan: waiting for the guarantor | [371:139244](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=371-139244) |
| Requests › New request › Loan › If McGeorge charges interest (later) | [368:88019](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-88019) |
| Requests › New request › Letter | [316:195578](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-195578) |
| Requests › New request › Expense claim | [316:198559](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-198559) |
| Requests › New request › Training | [316:200586](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-200586) |
| Requests › New request › Change my details | [316:201949](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-201949) |
| Requests › New request › Raise a concern | [316:203434](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=316-203434) |
| Requests › Raise a concern › Check replies | [348:208672](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=348-208672) |
| Requests › New request › Cooperative | [342:174444](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=342-174444) |

### Page 3 · Me (details, money, file)
| Flow | Figma |
| --- | --- |
| Me › Personal details | [342:176425](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=342-176425) |
| Me › Beneficiaries | [342:178276](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=342-178276) |
| Me › Bank account | [317:132188](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-132188) |
| Me › Pension | [317:132795](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-132795) |
| Me › Pension › Add extra to your pension | [368:92120](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-92120) |
| Me › NHF (stop or join) | [368:92278](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-92278) |
| Me › Rent relief | [368:92657](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-92657) |
| Me › Rent relief › Check your claim | [371:140885](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=371-140885) |
| Me › Tax ID and NIN | [317:133396](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-133396) |
| Me › Job | [317:134007](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-134007) |
| Me › Memos | [317:135322](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-135322) |
| Me › Letters | [317:136526](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-136526) |
| Me › Documents | [317:137163](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-137163) |
| Me › Documents › Expiry reminder | [348:198395](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=348-198395) |
| Me › My assets | [348:199846](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=348-199846) |
| Me › My insurance | [348:200931](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=348-200931) |
| Me › My insurance › Add family to your HMO | [368:93064](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-93064) |

### Page 4 · Me (growth, cooperative, leaving, settings)
| Flow | Figma |
| --- | --- |
| Me › Expenses | [348:202486](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=348-202486) |
| Me › Appraisals | [348:204023](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=348-204023) |
| Me › Appraisals › My goals | [351:205975](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=351-205975) |
| Me › Appraisals › Improvement plan (Kunle) | [351:207201](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=351-207201) |
| Me › Training | [348:205465](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=348-205465) |
| Me › Training › My skills | [351:207996](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=351-207996) |
| Me › Training › Online course | [351:208987](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=351-208987) |
| Me › Contribution passport | [348:206700](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=348-206700) |
| Me › Cooperative (a member) | [317:138498](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-138498) |
| Me › Cooperative › Change monthly saving | [342:180239](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=342-180239) |
| Me › Cooperative › Borrow from the cooperative | [342:183312](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=342-183312) |
| Me › Cooperative › Leave the cooperative | [348:197321](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=348-197321) |
| Me › Cooperative (not a member yet: join) | [317:140112](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-140112) |
| Me › Refer someone for a job | [317:141375](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-141375) |
| Me › Resign | [317:143063](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-143063) |
| Me › Resign › Exit survey | [351:209859](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=351-209859) |
| Me › Resign › Final settlement and pension (Tunde) | [368:93222](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-93222) |
| Me › Notifications | [317:144032](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-144032) |
| Me › Your settings (light or dark) | [317:145090](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-145090) |
| Me › Sign-in and security | [317:146208](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-146208) |
| Me › Privacy and consent | [342:184404](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=342-184404) |
| Me › Ask a question | [368:93494](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-93494) |
| Me › Sign out | [317:146839](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-146839) |

### Page 5 · Things that come to her (from a notification or Memos)
| Flow | Figma |
| --- | --- |
| Notification › Reply to a query | [317:147666](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-147666) |
| Notification › Outcome of a hearing | [317:148439](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-148439) |
| Notification › Outcome of a hearing › Appeal | [348:207931](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=348-207931) |
| Notification › Outcome that affects pay (Kunle) | [368:93825](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=368-93825) |
| Notification › Outcome that affects pay › December payslip (Kunle) | [371:139422](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=371-139422) |
| Notification › Guarantee a colleague's car loan (Zainab) | [371:139602](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=371-139602) |
| Notification › Self-review | [317:149177](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-149177) |
| Notification › Appraisal result | [317:149865](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-149865) |
| Notification › Staff survey | [317:150581](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-150581) |
| Notification › Training booked | [317:151013](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=317-151013) |
| Notification › Transfer to another branch | [351:210575](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=351-210575) |

**Suggested milestones:** (1) shell, navigation, tokens and shared components; (2) Page 1; (3) Page 2; (4) Pages 3 and 4; (5) Page 5 and the prototype controls; (6) a full check against section 8. Share a link after each milestone, so the team can react early.

---

## 5. How the prototype should behave

- **Everything is clickable.** Every button, row, tab, link, dropdown and date field does what the Figma shows. People click everything in a prototype. If a Figma screen has no next step, log it (section 10). Don't invent one.
- **Dropdowns and dates:** on the phone they open a bottom sheet with the current choice ticked. On the computer they open a menu under the field, at the field's width. Date fields open the calendar shown in Figma, where weekends and public holidays aren't counted.
- **Forms:** light validation only, matching the error states in Figma: required fields, 10-digit account number, 11-digit BVN and NIN, limits. A button that sends something to someone always opens a form first, then a "sent" or done screen. It never jumps straight to "sent".
- **Feedback:** a small action that keeps you on the page shows a toast (with Undo where it can be undone). Finishing a task shows the Done screen (green tick), with what happens next, the key details and a way back.
- **Loading:** show the skeleton for about 600 ms when a list or page first opens, so the loading states get seen.
- **Live numbers:** some forms update as you type. Copy the rules from the screens and use the figures in section 6:
  - **Loan:** the most she can repay a month is the lower of 30% of pay and one-third of pay minus her other non-statutory deductions. Over the limit, sending is blocked and the largest allowed amount is offered. A salary advance is capped at one month's pay, repaid over at least 3 months, with no interest.
  - **Leave:** working days between two dates leave out weekends and public holidays. Balance before → after. Asking for more than the balance blocks sending and says by how much.
  - **Cooperative:** save ₦5,000–₦100,000 a month; borrow up to twice savings at 5% flat; keep a ₦50,000 minimum balance.
  - Don't recalculate payslips or tax. Show the figures exactly as designed.
- **Prototype controls.** Add a small floating "Prototype" button, hidden from screenshots with a keyboard shortcut. It opens a panel that:
  - **switches the person**: Halima (default), Kunle, Tunde, Aisha (new starter), Zainab (the guarantor);
  - **switches the plan** between Full and Essentials (Essentials hides Loans and Cooperative everywhere);
  - **switches online and offline**, showing the offline banner, saved payslips and offline clock-in;
  - **decides waiting requests**: for any request waiting on someone else, mark it Approved, Rejected (with the reason from Figma) or Returned. The employee then sees the matching outcome screen and notification;
  - **resets** all data to the start of the story.
- **PWA:** installable, with the add-to-home-screen and notification prompts (E19). On iPhone, push notifications only work after the app is added to the home screen (iOS 16.4 or later), so ask for notifications after install. iPhone has no background sync, so offline clock-ins send when the app is next opened with internet.
- **Clock-in location:** in the prototype, fake the location check. Use the prototype panel's "within 150 m / too far" toggle rather than real GPS.

---

## 6. Sample data (the story)

Put all of this in one place (for example `src/data/story.ts`) so the team can change it. **Where a screen shows a figure, the screen wins.**

**Company:** McGeorge Consulting Ltd. Head office in Lagos; Kano branch on Bompai Road. Staff IDs look like MCG-0187. Registry numbers look like MCG/HR/2026/0145. HR: +234 700 626 4367 · hr@mcgeorgeconsulting.com. Product addresses stay WorkMerate (for example no-reply@workmerate.com). Today in the story is early December 2026.

**Halima Bello (MCG-0187), the main person:**
- **Job:** customer service officer, Operations, Kano. Her manager is Bala Usman (Head of Operations). She lives and works in Kano State.
- **Pay:** Grade 5 · Step 2, gross ₦310,000.00 a month. That's basic ₦155,000.00, housing ₦46,500.00, transport ₦31,000.00 and other allowances ₦77,500.00.
- **November payslip:**

  | Item | Amount |
  | --- | --- |
  | PAYE (income tax) | ₦34,254.50 |
  | Pension (8%) | ₦18,600.00 |
  | NHF | ₦3,875.00 |
  | Cooperative | ₦20,000.00 |
  | Net pay | ₦233,270.50 |

  McGeorge also pays ₦23,250.00 into her pension (10%).
- **December payslip:** adds the leave allowance of ₦186,000.00. Net pay ₦385,790.50, paid 24/12.
- **January payslip:** rent relief applied, NHF stopped, loan repayment 1 of 12 (₦50,000.00). PAYE ₦32,252.00, net pay ₦189,148.00.
  - *Note:* the rent relief screens say PAYE becomes ₦31,554.50. That figure is with NHF still on. She also stops NHF in January, which removes the NHF tax relief, so January PAYE is ₦32,252.00. Both figures are correct.
- **Rent:** ₦900,000.00 a year, which gives a rent relief of ₦180,000.00.
- **NHF:** opted in on 06/03/2023. Stopping it adds ₦3,177.50 a month to her take-home pay.
- **Bank:** she is changing from GTBank ••••4412 to Access Bank ••••7781 (the change is in progress).
- **Loans and cooperative:** staff loan of ₦600,000.00 over 12 months from January 2027, no interest. Cooperative member saving ₦20,000.00 a month, with ₦260,000.00 saved.
- **Leave:** 20 days a year. 14 days left before she books 22/12–31/12.
- **Address and family:** 14 Zoo Road, Nassarawa LGA, Kano State. Born 1996. Next of kin is Abdullahi Bello (spouse). Beneficiaries: Abdullahi 60%, Hauwa Bello 40%.
- **Insurance:** Leadway group life ₦11,160,000.00. Hygeia HMO Silver at Kano Clinic, Zoo Road.

**Other people in the employee stories:**
- **Kunle Adebisi:** sales executive under Ngozi Eze, Lagos. Pay assumed at ₦280,000. Zenith ••••2045. His stories are the improvement plan, an outcome that affects pay (suspension without pay, demotion) and his December payslip (net ₦184,273.09).
- **Tunde Bakare:** sales officer, leaving on 31/12. ARM Pension. His stories are the final settlement and his pension after he leaves.
- **Aisha Lawal:** sales officer in Kano, new starter from Mon 04/05/2026. Next of kin Musa Lawal (father). Her story is the step-by-step onboarding.
- **Zainab Ibrahim:** a colleague asked to guarantee a car loan.

**Names on screens:**
- MD: Adebayo Okafor
- HR manager: Funke Adeyemi
- Finance manager: Chidi Nwosu
- Head of Sales: Ngozi Eze
- Payroll officer: Ibrahim Musa
- Cooperative secretary: Yetunde Bakare

**Formats (everywhere):**
- Dates as DD/MM/YYYY, times in 24-hour format.
- Naira with thousands separators and two decimals (₦310,000.00).
- Phone numbers start with +234.
- Bank accounts and IDs are masked (••••4412). BVN, NIN, RSA PIN and tax ID are hidden behind "Show".

---

## 7. Design rules (non-negotiable)

These come from the design owner. Reviewers should check them on every screen.

1. **No text may run over another element or out of its box. Ever.** Long single-line text (file names) truncates with an ellipsis. Meta lines wrap to at most 2 lines. Labels in detail rows wrap. Check at 360 px, 1366 px and 1440 px, and with long names.
2. **One icon, one meaning,** across the whole app. Use only these Phosphor icons for these meanings:

   | Meaning | Icon |
   | --- | --- |
   | Home | House |
   | Memos and documents | FileText |
   | Letters | Certificate |
   | Leave | CalendarBlank |
   | Approved or booked dates | CalendarCheck |
   | Clock in and out | Fingerprint |
   | Payslips | Receipt |
   | Loans | HandCoins |
   | Salary advance | Wallet |
   | Cooperative | PiggyBank |
   | Pension | Bank |
   | Contribution passport | ListChecks |
   | Expenses | CurrencyNgn |
   | Tax and statutory rules | Percent |
   | Requests | ClipboardText |
   | Appraisals | Star |
   | Training | GraduationCap |
   | Circulars | Megaphone |
   | Sign | Signature |
   | Minutes and messages (and WhatsApp) | ChatText |
   | Raise a concern | HandPalm |
   | My profile | UserCircle |
   | Leaving the company | UserMinus |
   | Partner lender | Handshake |
   | Security and privacy | Lock |
   | Settings | Gear |
   | Waiting | HourglassMedium |
   | Sign out | SignOut |

   Carets, close, check, bell, search, info and arrows are general interface icons. The full list is on the Figma Icons page ("Icon meanings"). Never reuse an icon for a new meaning: ask the designer instead.
3. **Spell out abbreviations the first time they appear on each screen.** For example "National Housing Fund (NHF)", "Bank Verification Number (BVN)" or "PAYE (income tax)". HR, MD, NYSC, PDF and ID stay short.
4. **Alert colours:** approved = success (green), not approved = error (red). Blue is only for neutral information. Status is always written in words, never shown by colour alone.
5. **The one action we want on a screen is a filled (primary) button,** not a link inside an alert.
6. **Computer forms put two fields per row.** Addresses, text areas, uploads and checkboxes take the full width. An odd field left over stays full width.
7. **Spacing and sizes come from the tokens.** Use the `gap/*` and `inset/*` scales, never one-off pixel values.
8. **Same information on phone and computer.** Many staff only have a phone, so anything the computer shows must be reachable on the phone.
9. **Accessibility (WCAG 2.1 AA):**
   - Touch targets at least 48 px on the phone.
   - A visible green focus ring 2 px off every control.
   - Inputs at 16 px on the phone, so iOS doesn't zoom.
   - Labels on every field.
   - Light and dark modes, plus "Match my device".
10. **Brand:**
    - Green #4A6117 for buttons, links, active navigation and focus.
    - Orange #C84C09 only for the logo and small highlights, never buttons or alerts.
    - Lime #E8EC67 only as a background.
    - The UI font is Inter, not Poppins: Poppins has no naira sign.

---

## 8. Done means

For each Section:
- [ ] Phone and computer versions match the Figma screenshots: layout, wording, figures.
- [ ] Every control goes where Figma says, and every screen has a way back.
- [ ] Every outcome in the Section can be reached (done, rejected, returned, error, empty, offline), using the prototype controls where needed.
- [ ] No text overflow at 360 px, 1366 px or 1440 px.
- [ ] Keyboard focus is visible and the order makes sense; light and dark modes both work.
- [ ] Icons match the table in section 7.

---

## 9. Still open (don't block on these)

- **Assumptions the design owner will confirm:**
  - Kunle's pay of ₦280,000.
  - Gratuity of half a month's basic pay per full year served.
  - Leave allowance of 10% of yearly basic, paid in December.

  Build with these figures for now.
- **Approver sides** (head of department, HR, payroll, MD, cooperative officer) are designed in later rounds. Use the prototype controls instead.
- **Candidate portal:** when a candidate accepts an offer, the real app opens the new-starter flow (E18 · 01). In this prototype, start it from the Aisha persona.

---

## 10. Reservations log (team: fill this in)

Write down anything that's unclear, missing, hard to build or looks wrong. The design owner will take these back into the design and update Figma and this brief. One line each:

| # | Who | Section / screen ID | What's the issue | Suggestion | Severity (blocker / should fix / nice to have) |
| --- | --- | --- | --- | --- | --- |
| 1 |  |  |  |  |  |
