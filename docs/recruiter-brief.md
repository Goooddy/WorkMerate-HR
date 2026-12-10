# WorkMerate HR · Recruiter and hiring manager portal · clickable prototype brief

For: Claude Code, and the team reviewing what it builds
Written: 10/12/2026 · Design owner: Goodness Ayano
Scope: **the Recruitment workspace (Tolulope Ade, HR officer) and the hiring manager's part of the head of department workspace (Ngozi Eze)**, added to the existing clickable prototype, with sample data. This is not the production build.

> Build this inside the same prototype repo as the employee, head of department and HR manager briefs. Add this file next to them (for example `docs/recruiter-brief.md`) and point `CLAUDE.md` at it. Everything in the employee brief still applies unless this brief says otherwise.

---

## 1. What we're building, and what we're not

**Building:**
- **The Recruitment workspace** on a phone (360 px) and a computer (1440 px). Tolulope posts approved requisitions as jobs and runs the pipeline. She also records credential checks, schedules interviews and keeps the talent pool. She prepares offers and hands accepted candidates to onboarding.
- **The hiring manager's screens for Ngozi** inside her head of department workspace: agreeing the shortlist, her interview scorecard, agreeing the hire choice and approving the offer memo.
- **The candidate's careers pages** (no sign-in) and the **verifier's check of an offer letter**, for this story only.
- **AI recruitment, an add-on that is built later.** It's designed in full, so show it behind a prototype switch.

**Not building:**
- No backend, real sign-in or database. Everything runs on the sample data in section 6.
- No MD, payroll or full HR manager portal. When an offer goes to Funke or the MD, the prototype fakes their decision (section 5).
- No new My space. When Tolulope switches to My space, the employee prototype opens as her (section 5).
- No real AI. The "AI" scores, fields and summaries are fixed sample text.

---

## 2. Where the truth lives

| What | Where | Use it for |
| --- | --- | --- |
| **Figma file** | https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR | Every screen, state, word and number. **Figma wins on layout, wording and figures.** |
| PRD v1.1 | https://docs.google.com/document/d/1C4A0QuotRCLg1gLfcp8ry1-Ya18q0t2nek_NspZNUwo/edit | Why a feature exists and its rules (PLN-03/04, REC-01 to REC-09, AIR-01 to AIR-05) |
| Walkthrough doc | https://claude.ai/artifact/LE4zxR1p4AhtLZdQxSNg7W | The "Recruiter and hiring manager" part: a plain-English route linked to every Section, plus a table of where this role meets the others |
| Other briefs | `claude/employee-prototype-brief.md`, `claude/head-of-department-prototype-brief.md`, `claude/hr-manager-prototype-brief.md` | Setup, behaviour and design rules shared by every portal |

**Which Figma pages to build from:** the five **"Role · Recruiter and hiring manager"** pages, laid out by where the person taps. Each Figma **Section** is one flow, named by where it starts (for example "Requisitions › Sales officer · Kano (MCG/SAL/2026/029) › Post the job"). Inside each Section, screens sit in step order as **pairs**: phone, then computer. The caption above each screen reads `step · screen ID · what happens · phone/computer`. A Section label says when a flow is shown for someone else (Ngozi, a candidate, a verifier).

Screen letters:
- **R4** Home and bell
- **R5** Requisitions and posting
- **R6** Jobs
- **R7** Pipeline
- **R8** Candidates and checks
- **R9** Interviews
- **R10** Ngozi, as hiring manager
- **R2 · 04–05** Ngozi's scorecard
- **R11** Offers
- **R12** Hand-over to onboarding
- **R13** Talent pool
- **R14** AI recruitment
- **R15** Me and My space
- **R16** States
- **X4** The candidate's side
- **V1 · 05** The verifier

The page "Flow · Recruiter and hiring manager (added 10/12)" is the design source. Don't build from both.

---

## 3. Setup

Same stack as the other prototypes. Add a third workspace, **Recruitment**, next to My space. Tolulope has two workspaces: Recruitment and My space (PRD ACC-04). Ngozi keeps her Head of department workspace; the hiring-manager screens live in its Approvals, Home and Hiring.

---

## 4. Screen map (build order)

### Navigation
- **Phone (Tolulope):** bottom bar **Home · Jobs · Candidates · Interviews · Me**. It shows only on those five tab screens; other screens have a back arrow and no bar. The Jobs tab starts with a **"More recruitment"** card that opens Requisitions, Offers, Talent pool, Referrals and Memos.
- **Computer (Tolulope):** the Side nav variant **"Workspace=Recruitment"**: Home, Memos · RECRUITMENT: Requisitions, Jobs, Candidates, Interviews, Offers, Talent pool · Settings, Collapse menu. Copy the order from the component. The active item uses the filled icon in green.
- **Ngozi:** her head of department bar and menu (see the HOD brief).
- **Computer sub-pages** have a "← parent" link above the title. Every result screen has a way back.

### Page 1 · Getting in and Home
| Flow | Figma |
| --- | --- |
| Activate your account | [604:16905](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-16905) |
| First sign-in after activation | [604:17453](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-17453) |
| Add to home screen and turn on notifications | [604:17756](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-17756) |
| Sign in (texted code on a new device) | [604:18262](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-18262) |
| Wrong password | [604:18485](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-18485) |
| Forgot password | [604:18614](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-18614) |
| Signed out after 15 minutes | [604:18882](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-18882) |
| Opening a page she can't use | [604:19116](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-19116) |
| Home | [604:19165](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-19165) |
| Bell › Notifications | [604:19302](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-19302) |
| Search (candidates, jobs and offers only) | [604:19398](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-19398) |

### Page 2 · Requisitions, jobs and pipeline
| Flow | Figma |
| --- | --- |
| Requisitions | [604:19458](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-19458) |
| Post the 029 job (job type and closing date open, share the link) | [604:19620](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-19620) |
| Can't post yet (with the MD) | [604:20252](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-20252) |
| Jobs | [604:20301](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-20301) |
| Close the store keeper job early | [604:20401](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-20401) |
| Change the 029 closing date | [604:20671](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-20671) |
| Loading, didn't load, offline | [604:20838](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-20838) |
| Locked on the Essentials plan | [604:21006](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-21006) |
| Pipeline (021) | [604:21044](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-21044) |
| Move several at once | [604:21134](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-21134) |
| Reject with a reason › rejected list | [604:21438](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-21438) |
| Add a walk-in candidate | [604:21824](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-21824) |
| 029 with no applicants yet | [604:22120](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=604-22120) |

### Page 3 · Candidates and interviews
| Flow | Figma |
| --- | --- |
| Candidates | [607:23166](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-23166) |
| Khadija › record her reference (check, result, date open) | [607:23321](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-23321) |
| Grace › a check that isn't confirmed | [607:23847](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-23847) |
| Referrals | [607:23945](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-23945) |
| Talent pool › search › add to a job | [607:24033](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-24033) |
| Talent pool › consent ending (ask again or remove) | [607:24481](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-24481) |
| Interviews | [607:24635](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-24635) |
| Propose the shortlist | [607:24760](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-24760) |
| Schedule interviews (date, place, length open) | [607:24866](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-24866) |
| Joy asks to move her interview | [607:25396](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-25396) |
| Remind a panel member | [607:25686](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-25686) |
| Panel scores › hire choice | [607:25912](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=607-25912) |

### Page 4 · Ngozi's approvals and offers
| Flow | Figma |
| --- | --- |
| Ngozi › shortlist › swap someone and agree | [611:27225](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-27225) |
| Ngozi › scorecard for Khadija | [611:27722](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-27722) |
| Ngozi › hire choice › agree or ask for changes | [611:27849](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-27849) |
| Ngozi › offer memo › approve or send back | [611:28132](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-28132) |
| Offers | [611:28527](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-28527) |
| Make an offer (every field open) | [611:28629](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-28629) |
| Waiting for approval | [611:29316](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-29316) |
| Approved, letter sent with a QR code | [611:29362](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-29362) |
| Sent back by Ngozi › send again | [611:29422](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-29422) |
| Not approved by the MD | [611:29562](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-29562) |
| Accepted | [611:29622](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-29622) |
| Declined, or no reply by the date | [611:29682](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=611-29682) |
| Sent back by Funke (HR) | [633:348994](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=633-348994) |

### Page 5 · Candidate's side, onboarding, AI and Me
| Flow | Figma |
| --- | --- |
| Careers page › apply (Khadija) | [618:38812](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-38812) |
| Ask for another time (Joy) | [618:39014](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-39014) |
| Offer › accept (Khadija) | [618:39278](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-39278) |
| Offer › decline (Aminu) | [618:39470](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-39470) |
| Verifier › offer letter is genuine | [618:39661](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-39661) |
| Start onboarding | [618:39695](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-39695) |
| AI › locked, then turned on (rules) | [618:39806](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-39806) |
| AI › must-haves and knockout questions | [618:39929](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-39929) |
| AI › suggested order › CV read into fields | [618:40165](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-40165) |
| AI › send a test › result | [618:40319](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-40319) |
| AI › interview summary draft | [618:40527](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-40527) |
| AI › candidate consent on the form | [618:40607](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-40607) |
| Me | [618:40676](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-40676) |
| Your settings › notification settings | [618:40817](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-40817) |
| Sign out | [618:41027](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-41027) |
| Switch to My space | [618:41184](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-41184) |
| Own leave › approved by Funke | [618:41412](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-41412) |
| Own leave › not approved | [618:41678](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-41678) |
| Switch back to Recruitment | [618:41844](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=618-41844) |

**Suggested milestones:**
1. The Recruitment workspace, navigation and Home.
2. Page 2: requisitions, jobs and the pipeline.
3. Page 3: candidates and interviews.
4. Page 4: Ngozi's screens and the offers.
5. Page 5: the candidate's side, onboarding, Me and My space.
6. AI behind its switch.
7. A full check against section 8.

Share a link after each milestone.

---

## 5. How the prototype should behave

Everything in section 5 of the employee brief applies (everything clickable, pickers, light validation, toasts and Done screens, loading skeletons). Added for this role:

- **One record, many sides.** Tolulope, Ngozi and the candidate read and write the same records:
  - When Ngozi swaps someone on the shortlist, Tolulope's Interviews show the new five.
  - When Ngozi sends the offer back, Tolulope sees Ngozi's exact words.
  - When the MD approves, Khadija's offer page shows the letter.
  - When Khadija accepts, the pipeline moves her to Hired.
- **Nothing reaches a candidate before it's approved.** Offers stay invisible to candidates until the MD approves. Rejections are sent only after a person presses Reject with a reason.
- **AI never decides** (PRD AIR-05). Suggested scores and flags only sort and highlight. No AI path moves, rejects or messages a candidate. Scores leave out age, gender, state of origin, religion and photos. A candidate who unticks AI consent is never scored.
- **A failed credential check doesn't reject anyone.** It only shows on the profile and to Ngozi.
- **Own requests never come back to the person.** Tolulope's leave goes to Funke, and Hauwa Sani records it.
- **Phone pipeline tabs scroll sideways** to the active stage, as in Figma.
- **Prototype controls,** added to the shared panel:
  - **switch the person:** Tolulope (default) or Ngozi;
  - **switch the plan:** Growth or Compliance (recruitment on), or Essentials (recruitment locked);
  - **AI recruitment add-on:** off (locked) or on;
  - **decide what's waiting on others:**
    - Ngozi on the shortlist: agree, or swap someone.
    - Ngozi on the hire choice: agree, or ask for changes.
    - Ngozi, Funke and the MD on the offer: approve, send back, or not approve.
    - Khadija: accept. Aminu: decline, or no reply.
    - Joy's request to move: move it, or keep the time.
  - **jump in time:** 02/12 (shortlist), 03/12 (scheduling), 09/12 (interview day, default), 10/12 (offers), 11/12 (accepted);
  - **switch online and offline;**
  - **reset** to the start of the story.

---

## 6. Sample data (the story)

Add to `src/data/story.ts`. **Where a screen shows a figure, the screen wins.** Today in the story is **Wednesday 09/12/2026**. The full table is in `claude/recruiter-hiring-manager-portal-rebuild.md`.

**People**
- **Tolulope Ade:** HR officer (recruitment), Lagos HQ.
  - Staff ID MCG-0158. Her manager is Funke Adeyemi.
  - tolulope.ade@mcgeorgeconsulting.com · +234 809 ••• 6612.
- **Ngozi Eze:** Head of Sales, the hiring manager. She chairs the interview panel.
- **Musa Bello:** senior sales officer, Kano. He sits on the panel.

**Requisitions and jobs**
- **MCG/SAL/2026/021: Sales officer · Kano · Grade 4 · 2 places.**
  - Approved 14/08/2026 and posted 16/11/2026. Applications closed 30/11/2026, with 38 applicants.
  - Stages: Applied 21, Screened 8, Interview 5, Rejected 4 (then 5).
- **MCG/SAL/2026/029: Sales officer · Kano · 1 place,** replacing Tunde Bakare from 01/02/2027.
  - Approved by Funke on 07/12 and by the MD on 08/12.
  - Posted 09/12/2026 at 09:30. Applications close 23/12/2026.
- **MCG/OPS/2026/093: Store keeper · Kano.** Live until 31/12/2026, with 9 applicants.
- **Sales supervisor · Lagos HQ · Grade 8.** With the MD.
- **Grade 4 band (Officers):** ₦180,000 – ₦230,000 a month (Step 1 is ₦200,000).

**Interviews on 09/12/2026, Kano office, Bompai Road**

| Time | Candidate | Panel average |
| --- | --- | --- |
| 09:00 | Khadija Umar | 4.6 |
| 10:00 | Aminu Bello | 4.2 |
| 11:00 | Ibrahim Yakubu | 3.7 |
| 12:00 | Grace Okon | 3.4 |
| 14:00 | Joy Eke (moved from 13:00) | 2.8 |

- Ngozi agreed the shortlist on 03/12 at 09:15 after swapping Musa Lawan for Ibrahim Yakubu.
- The hire choice went to Ngozi on 09/12 at 17:05, and she agreed at 17:40.

**Khadija Umar's offer**
- Memo MCG/HRM/2026/446.
- Grade 4 · Step 1, ₦200,000.00 a month (basic ₦100,000 · housing ₦50,000 · transport ₦30,000 · motorbike allowance ₦20,000).
- Starts Monday 04/01/2027. Reply by 18/12/2026.
- Approvals on 10/12: Ngozi at 10:15, Funke at 11:05, the MD at 15:20.
- Letter MCG/HR/2026/0188, check code R8K2QM.
- She accepted on 11/12 at 08:45. Her staff ID is MCG-0253.
- She was referred by Yusuf Garba, who gets ₦50,000 after her probation (04/07/2027).

**Aminu Bello's offer**
- Memo 447, letter 0189.
- He declined on 12/12/2026 at 13:10: "I’ve accepted a counter-offer from Nestlé."

**Where this role and the others must say the same thing**

| Flow | This role | Other side |
| --- | --- | --- |
| Requisition 029 | R5 · 02–07 | Ngozi D3 · 01–14; Funke's approval (HR page 3) |
| Ngozi's Hiring list (4 requisitions, 029 with HR on 04/12) | — | HOD page 3, D1 · 08 and D3 · 04 |
| Scorecard for Khadija | R2 · 04–05 | HOD page 1, Home › Kano interviews |
| Offer and acceptance | R11 · 09–15 | X4 · 08–10 (candidate) |
| Offer letter check | — | V1 · 05 (verifier) |
| Onboarding | R12 · 01–02 | Funke's onboarding list H17 · 01 shows Khadija (HR page 4); E18 new starter steps |
| Recruitment lists | R5, R6 | HR page 4, H1 · 01/08/10 (December data) |

---

## 7. Design rules (non-negotiable)

All of section 7 of the employee brief applies. Icons for this role (one icon, one meaning):

| Meaning | Icon |
| --- | --- |
| Requisitions | FilePlus |
| Jobs, recruitment | Briefcase |
| Candidates | UserList |
| Interviews | UserFocus |
| Offers (offer letters) | Certificate |
| Talent pool | BookmarkSimple |
| AI recruitment (suggestions only) | Sparkle |
| Tests and scorecards | Exam |
| Waiting on you | Tray |

Also:
- **Recruiters never see staff records,** pay, bank or medical details. Search covers candidates, jobs and offers only.
- **Approved** outcomes use the success alert, **not approved** the error alert, and **sent back** the amber result. Blue is only for neutral information.

---

## 8. Done means

For each Section:
- [ ] Phone and computer match the Figma screenshots: layout, wording, figures.
- [ ] Every control goes where Figma says; every screen has a way back.
- [ ] Every outcome can be reached (approved, sent back, not approved, accepted, declined, no reply, error, empty, offline, plan, AI on and off), using the prototype controls where needed.
- [ ] Crossovers show the exact words, dates and references on both sides.
- [ ] No text overflow at 360 px, 1366 px or 1440 px; focus visible; light and dark modes work.
- [ ] Icons match the tables in this brief and the employee brief.

---

## 9. Still open (don't block on these)

- **The MD's offer-memo screens** come in his round; use the prototype controls instead. Funke's are on HR page 3 (H1 · 17–21), and the other shared flows are listed in `claude/shared-flows-first-four-roles.md`.
- **Old April 2026 screens** (Aisha Lawal's hire) stay on Flow · H1 Hire as history. Don't build them.
- **The calendar's Cancel and Apply buttons** are 40 px on the phone; this needs a fix in the shared component.

---

## 10. Reservations log (team: fill this in)

| # | Who | Section / screen ID | What's the issue | Suggestion | Severity (blocker / should fix / nice to have) |
| --- | --- | --- | --- | --- | --- |
| 1 |  |  |  |  |  |
