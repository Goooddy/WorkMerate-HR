# WorkMerate HR · HR manager portal · clickable prototype brief

For: Claude Code, and the team reviewing what it builds
Written: 09/12/2026 · Design owner: Goodness Ayano
Scope: **the HR manager portal**, added to the employee and head of department (HOD) clickable prototype, with sample data. This is not the production build.

> Build this inside the same prototype repo. Add this file next to the employee and HOD briefs (for example `docs/hr-manager-brief.md`) and point `CLAUDE.md` at all three. Everything in the employee and HOD briefs still applies unless this brief says otherwise.

---

## 1. What we're building, and what we're not

**Building:** the HR manager workspace of WorkMerate HR, on a phone (360 px) and on a computer (1440 px). The HR manager:
- checks and records what heads of department approved;
- approves loans and staff changes, with the MD giving any second approval;
- runs staff records, onboarding, recruitment, letters, leave, attendance, performance and learning, employee relations and exits;
- writes HR memos;
- as an employee too, switches to My space for her own payslips and leave.

Every step exists on both devices.

**Not building:**
- No backend, real sign-in or database. Everything runs on the sample data in section 6.
- No payroll, MD, Finance, compliance or HR admin portals. When something leaves HR for one of them, the prototype fakes their decision (section 5).
- No new My space. When Funke switches to My space, the employee prototype opens as Funke (section 5).
- No free-form memos outside HR memos. Those belong to WorkMerate E-memo.

---

## 2. Where the truth lives

| What | Where | Use it for |
| --- | --- | --- |
| **Figma file** | https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR | Every screen, state, word and number. **Figma wins on layout, wording and figures.** |
| PRD v1.1 | https://docs.google.com/document/d/1C4A0QuotRCLg1gLfcp8ry1-Ya18q0t2nek_NspZNUwo/edit | Why a feature exists and what the rules are (requirement IDs such as ACC-07) |
| Walkthrough doc | https://claude.ai/artifact/LE4zxR1p4AhtLZdQxSNg7W | Plain-English route through the HR manager portal ("HR manager" part, Parts 1–15), linked to the Figma Sections, with a table of where HR, HOD and employee flows meet |
| Employee and HOD briefs | `claude/employee-prototype-brief.md`, `claude/head-of-department-prototype-brief.md` in the Workmerate HR project | Setup, behaviour, design rules and the screens HR's flows connect to |

**Which Figma pages to build from:** the seven **"Role · HR manager"** pages, laid out by where Funke taps.
- Every Figma **Section** is one flow, named by where it starts (for example "Approvals › Halima's car loan › Reject").
- Inside each Section, screens sit in step order as **pairs**: phone, then computer.
- The caption above each screen reads `step · screen ID · what happens · phone/computer`.
- A dash (—) in the computer caption means the step exists only on the phone (for example the phone's view switcher).

Frame names follow `H15 · 08 Car loan sent to the MD · HR manager · Mobile` / `· Desktop`. Screen letters: H HR, S shared. The "Flow · HR manager (added 09/12)" page is the design source. The portal pages are copies laid out for you, so build from the portal pages only.

---

## 3. Setup

Same stack as the employee and HOD prototype. Add **HR manager** as a third workspace beside Head of department and My space (PRD ACC-04). The HR menu and bottom bar show only in the HR manager workspace.

---

## 4. Screen map (build order)

### Navigation
- **Phone:** a bottom bar with five tabs: **Home · Approvals · Staff · Memos · Me**. PRD section 9 gives approvers their own bar. It shows only on those five tab screens. Screens opened from a tab have a back arrow and no bottom bar. The Staff tab starts with a **"More HR work"** card that opens Recruitment, Onboarding, Leave, Attendance, Performance and learning, Employee relations, Exit, Letters and Reports.
- **Computer:** the HR manager side menu (Side nav component, variant "Workspace=HR manager"):
  - Dashboard, Approvals (with count), Memos.
  - *People:* Staff, Recruitment, Onboarding, Leave, Attendance, Performance and learning, Employee relations, Exit.
  - *Company:* Letters, Reports.
  - Then Settings and Collapse menu.
  - Payroll and Compliance are hidden. HR reaches loans through Approvals.
- **Switching workspace:** on the phone, Me › Switch to My space, and back from the initials at the top. On the computer, from the person's name at the top right.
- **Computer sub-pages** have a "← parent" link above the title. Every result screen has a way back.

Link pattern: `https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=<id with - for :>`

### Page 1 · Getting in and Home
| Flow | Figma |
| --- | --- |
| Activate your account | [526:20](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=526-20) |
| First sign-in after activation | [526:568](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=526-568) |
| Add to home screen and turn on notifications | [526:922](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=526-922) |
| Sign in (texted code on a new device) | [526:1428](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=526-1428) |
| Wrong password | [526:1702](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=526-1702) |
| Forgot password | [526:1831](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=526-1831) |
| Signed out after 15 minutes | [526:2099](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=526-2099) |
| Opening a page she can't use (Payroll) | [526:2333](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=526-2333) |
| Home | [539:24324](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=539-24324) |
| Home › Halima's annual leave › Record it | [539:24512](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=539-24512) |
| Home › Halima's staff loan › Approve | [539:25253](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=539-25253) |
| Home › Peace Uche's probation › Confirm | [539:25958](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=539-25958) |
| Home › Zainab's memo › Approve and sign | [539:26675](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=539-26675) |
| Home › See all in Approvals | [539:27011](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=539-27011) |
| Home › My tasks | [539:27537](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=539-27537) |
| Home › Search | [539:27874](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=539-27874) |
| Home › Notifications | [539:28204](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=539-28204) |
| Home › Coming up | [539:28496](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=539-28496) |

### Page 2 · Approvals (leave, loans, staff changes)
| Flow | Figma |
| --- | --- |
| Waiting on you (15, grouped by type) | [538:20](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-20) |
| Record several leave requests together | [538:360](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-360) |
| Halima's annual leave › Record it | [538:1767](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-1767) |
| Aisha's maternity leave › Record it, tell payroll | [538:2660](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-2660) |
| Staff loan › Approve / Reject | [538:3541](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-3541) · [538:4398](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-4398) |
| Car loan › Approve / Reject | [538:5253](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-5253) · [538:6112](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-6112) |
| New phone number › Approve / Reject | [538:6967](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-6967) · [538:7818](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-7818) |
| Beneficiaries › Approve / Reject | [538:8667](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-8667) · [538:9514](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-9514) |
| HMO family › Approve / Don't add yet | [538:10359](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-10359) · [538:11210](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-11210) |
| From the email | [538:12059](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-12059) |
| Done (and things recorded for you to note) | [538:12610](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-12610) |
| Loading, didn't load, offline, Growth plan | [538:13304](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-13304) |

### Page 3 · Approvals (probation, hiring, transfers, training, memos)
| Flow | Figma |
| --- | --- |
| Peace Uche's probation › Confirm / Send back | [538:28723](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-28723) · [538:29592](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-29592) |
| Ngozi's requisition › Approve / Send back | [538:30459](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-30459) · [538:31312](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-31312) |
| Fatima Bako's transfer › Approve | [538:32163](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-32163) |
| Halima Bello's transfer › Approve | [538:33056](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-33056) |
| Halima's CRM admin course › Book her place | [538:33949](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-33949) |
| Zainab's memo › Approve and sign / Return | [538:34814](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-34814) · [538:35302](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-35302) |

### Page 4 · Staff, onboarding, hiring and letters
| Flow | Figma |
| --- | --- |
| Staff | [554:20](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-20) |
| Search finds no one | [554:285](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-285) |
| Halima's profile, tab by tab | [554:588](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-588) |
| Bank account change › Approve and send to the MD / Reject | [554:2271](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-2271) · [554:2815](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-2815) |
| New this month · Leaving · Add staff | [554:3427](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-3427) · [554:3765](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-3765) · [554:4113](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-4113) |
| Org chart · Import from a spreadsheet | [554:4566](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-4566) · [554:4994](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-4994) |
| Account requests › Approve / Decline | [554:5407](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-5407) · [554:5829](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-5829) |
| Onboarding · Aisha's payroll checks · Assets issued | [554:6307](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-6307) · [554:6387](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-6387) · [554:6985](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-6985) |
| Recruitment · Post the Kano job (029) · Aisha's offer · Talent pool | [554:7379](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-7379) · [554:7490](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-7490) · [554:7821](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-7821) · [554:8223](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-8223) |
| Letters › Approve and issue / Return | [554:8432](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-8432) · [554:8741](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-8741) |
| Letters › Withdraw · Withdrawn · Fatima's transfer letter | [554:9118](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-9118) · [554:9412](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=554-9412) · [563:29154](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-29154) |

### Page 5 · Leave, attendance, performance and learning
| Flow | Figma |
| --- | --- |
| Leave › Team calendar | [563:2522](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-2522) |
| Leave › Add a short-notice public holiday (date open) | [563:2804](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-2804) |
| Leave › Balances · Requests (loading first) | [563:3598](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-3598) · [563:3738](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-3738) |
| Attendance › Today (phone view switcher open) | [563:3982](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-3982) |
| Attendance › Shifts and rosters · Overtime rules | [563:4165](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-4165) · [563:4679](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-4679) |
| Attendance › Timesheets for payroll · Fingerprint import | [563:4825](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-4825) · [563:5106](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-5106) |
| Probation list | [563:5413](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-5413) |
| Appraisal › Balance ratings (Musa 4 → 3), outcomes memo to the MD | [563:5513](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-5513) |
| Kunle's improvement plan › Closed / Extended | [563:6210](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-6210) · [563:6333](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-6333) |
| Skills matrix · Add a course (who open) · Survey results | [563:6456](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-6456) · [563:6636](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-6636) · [563:6986](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=563-6986) |

### Page 6 · Employee relations and exit
| Flow | Figma |
| --- | --- |
| Cases | [569:622](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-622) |
| Query › Issue to Kunle · Reply and hearing booked | [569:706](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-706) · [569:836](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-836) |
| Hearing › Written warning · Suspension · Demotion | [569:984](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-984) · [569:1169](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-1169) · [569:1323](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-1323) |
| Appeal › Upheld / Not upheld | [569:1477](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-1477) · [569:1590](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-1590) |
| Grievances and reports | [569:1703](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-1703) |
| Circulars › Send · Remind | [569:1776](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-1776) · [569:2040](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-2040) |
| Exit › Everyone leaving | [569:2237](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-2237) |
| Exit › Tunde's clearance and settlement · Pension notice and certificate | [569:2332](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-2332) · [569:2579](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-2579) |
| Exit › Start an exit · Retirement | [569:2772](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-2772) · [569:2826](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=569-2826) |

### Page 7 · Memos, Me and settings
| Flow | Figma |
| --- | --- |
| Memos › Inbox · Sent | [574:52038](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=574-52038) · [574:52133](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=574-52133) |
| Memos › Write HR memo 0170 (date open, sent, who has read it) | [574:52321](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=574-52321) |
| Me and account menu · Your settings · Notification settings | [574:52568](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=574-52568) · [574:52781](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=574-52781) · [574:53110](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=574-53110) |
| My space › Switch | [574:53239](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=574-53239) |
| My space › Own leave › Approved / Not approved | [574:53484](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=574-53484) · [574:53750](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=574-53750) |
| My space › Switch back to HR manager | [574:53916](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=574-53916) |

**New employee screens to add with this round** (the employee side of HR's decisions, Role · Employee pages 2 and 3):
- E4 · 32–33: car loan approved / not approved ([576:71321](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=576-71321), [576:71430](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=576-71430)).
- E8 · 35–36: phone number updated / not changed ([576:88317](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=576-88317), [576:88429](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=576-88429)).
- E8 · 37–38: HMO family added / not added yet ([576:88541](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=576-88541), [576:88647](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=576-88647)).

Also re-check E10 (Kunle's query and appeal), E16 (Halima's transfer), E8 · 04 (bank change timing) and D3 · 02 (Ngozi's requisition). Their wording changed on 09/12.

**Suggested milestones:**
1. The HR workspace, navigation and Home.
2. Pages 2–3, the approvals.
3. Page 4.
4. Page 5.
5. Page 6.
6. Page 7 and My space.
7. The crossovers with the employee and HOD prototypes (section 5).
8. A full check against section 8.

Share a link after each milestone.

---

## 5. How the prototype should behave

Everything in section 5 of the employee and HOD briefs applies. Added for HR:

- **Decisions are shared with the employee and HOD prototypes.** Where a request passes through HR, all sides read and write the same record.
  - Example: when Funke rejects Halima's car loan, Halima sees E4 · 33 with Funke's exact reason, and Bala's Done tab shows it.
  - When Funke changes Musa's rating, Bala sees D5 · 16.
  - The pairs are listed in section 6.
- **HR's step comes after the head of department.** For leave, HR **records** what the HOD approved (it doesn't approve it again). Maternity leave also tells payroll. Loans, bank changes, transfers, settlements and the appraisal outcomes then need the **MD's second approval**; the result screen says "Sent to the MD".
- **Approvals list:** 15 items in 10 groups, oldest first in each group. Deciding an item removes it, updates the group count, the tab count and the nav badge, and shows a toast. "Record several" records the ticked leave items in one go.
- **A decision always opens a sheet first** (phone) or a dialog (computer), with a minute or a reason, then the toast. Rejecting, returning or sending back needs a reason. Approving takes an optional minute.
- **Funke never approves her own requests.** Her own leave is made in My space and goes to the MD. Tolulope Ade (HR officer) does the HR recording step. Her Approvals list never shows it.
- **Employee relations:** after the hearing, the panel's choice (written warning, suspension, demotion) decides which letter is issued. Suspension and demotion send their pay effect to payroll. An appeal goes to the MD, and HR only sends the case file.
- **Pickers and dates:** every dropdown and date field opens (use the open-state screens as the pattern). The date picker shows December 2026 with the chosen day selected.
- **My space:** switching opens the employee prototype as Funke (her data in section 6), with the employee bar and menu and a toast. Switching back returns to HR Home with "You're back in HR manager."
- **Prototype controls,** added to the existing panel:
  - **switch the workspace:** HR manager (Funke), Head of department (Ngozi or Bala), Employee;
  - **switch the plan:** Compliance, Growth or Essentials (the Growth plan state on Approvals);
  - **decide what's waiting on others:**
    - the MD on the car loan, the bank change, Fatima's transfer, Tunde's settlement, the appraisal outcomes, Kunle's appeal (upheld or not) and Funke's own leave (approved or not);
    - the hearing panel (warning, suspension or demotion);
  - **jump in time:**
    - 09/12/2026, the hearing;
    - 14/12/2026, the appeal decision;
    - 31/12/2026, Tunde's last day;
    - 31/03/2027, Kunle's final review;
  - **switch online and offline;**
  - **reset** to the start of the story.

---

## 6. Sample data (the story)

Keep using `src/data/story.ts` and add the HR data. **Where a screen shows a figure, the screen wins.** Home and Approvals are a snapshot of **Monday 07/12/2026**.

**Funke Adeyemi:**
- HR manager, Lagos HQ; joined 01/06/2019.
- Her manager is the MD, Adebayo Okafor.
- Phone +234 802 ••• 7316 · funke.adeyemi@mcgeorgeconsulting.com.
- Her account is approved by the MD (ACC-02). She confirms a texted code on every new device (ACC-07).
- Her own leave: 18/01 – 22/01/2027, 5 days; her 2027 balance goes from 20 to 15 days. Tolulope Ade covers.
- The MD's "not approved" reason: "The year-end audit runs from 18/01 to 22/01. Please pick dates in February."

**HR's Approvals queue (15):** Leave 2, Loans 2, Staff changes 3, Probation 1, Hiring 1, Transfers 2, Training 1, Memos 1, Letters 1, Accounts 1. The groups and items are exactly as on [538:20](https://www.figma.com/design/ZeKSQuWSBNsj7HNEYZ7cuW/Workmerate-HR?node-id=538-20).

**When Funke decides (times on the result screens):**
- 07/12: leave recorded 09:20; maternity 09:25; staff loan 09:30; car loan 09:35; phone 09:40; HMO 09:45; probation 09:50; requisition 10:10; memo signed 10:20; training booked 10:30.
- 08/12: beneficiaries 10:05.
- 09/12: transfers 11:05 and 11:10.

**Funke's reasons, word for word on both sides:**

| Request | Reason |
| --- | --- |
| Staff loan, not approved | This year's loan budget is used up. You can ask again from 05/01/2027. |
| Car loan, not approved | Both loans together go over one-third of your pay. We've approved your staff loan; ask for the car loan again from 01/07/2027. |
| Phone number, not changed | We couldn't reach you on the new number. Call HR on +234 700 626 4367, then send it again. |
| Beneficiaries, not approved | Amina is under 18. Name an adult trustee to receive her share. |
| HMO family, not added yet | The marriage certificate is hard to read. Upload a clearer copy. |
| Probation, sent back | Add one thing Peace should work on next, so her first appraisal has a goal. |
| Requisition, sent back | Add the main duties so I can write the job advert. |
| Memo, returned | Please confirm the agency checks references before the officer starts. |
| Letter request, returned | Add the bank's branch address so the letter is addressed properly. |
| Musa's rating, 4 → 3 | Operations rated well above other departments. Musa's escalations were over target from July to September. |

**Kunle Adebisi** (Sales executive, Lagos, under Ngozi Eze):
- **Query:** memo MCG/HRM/2026/402, 02/12/2026, 09:30, copied to Ngozi. Reply by Fri 04/12, 17:00.
- **His reply** (04/12/2026, 15:20): "I travelled to Ibadan for a family emergency on 23/11 and had no network to call. I'm sorry I didn't ask for leave before going."
- **Hearing:** Wed 09/12/2026, 10:00, Board room, Lagos HQ (memo MCG/HRM/2026/411). Chidi Nwosu chairs, with Ngozi on the panel, Funke as secretary and Peace Uche as Kunle's colleague.
- **Outcomes:**
  - written warning MCG/HR/2026/0151, until 10/12/2027;
  - suspension 0152, 14/12 – 18/12/2026, ₦63,636.36 less in December pay;
  - demotion 0153, ₦280,000 → ₦245,000 a month from January 2027.
- **Appeal** (11/12/2026, 14:10): "I was absent on 24/11 and 25/11 because my mother was admitted to hospital in Ibadan. I called Ngozi on 24/11 and have the hospital note."
- **MD's decision** (14/12/2026, 11:30): upheld, "The hospital note confirms the emergency and Ngozi was told that morning."; not upheld, "The note covers 24/11 but not 25/11, when you didn't call in."
- **Improvement plan:** 04/01 – 31/03/2027. The final review with Ngozi and HR is on 31/03/2027, 10:00. It ends closed (all targets met) or extended to 30/04/2027 (CRM (customer records) logging was 89% in March).

**Tunde Bakare:**
- Leaves 31/12/2026.
- Settlement ₦212,290.91, sent to the MD for second approval.
- Pension notice to ARM Pension Managers (PEN••••••3390), sent 31/12/2026, 15:00.
- Certificate of service MCG/HR/2026/0164.

**Other figures:**
- **Appraisal 2026:** 196 people, extra ₦975,000.00 a month from January 2027, 6 improvement plans. Results are shared 12/01/2027. Outcomes memo MCG/HRM/2026/431.
- **HR memo** "Appraisal outcomes 2026: Sales" (MCG/HR/2026/0170): sent to Ngozi 02/12/2026, 10:15; confirmed 04/12/2026, 09:12.
- **Transfers:** Fatima Bako's letter MCG/HR/2026/0176, approved by Funke 09/12 and the MD 10/12. Halima Bello's letter MCG/HR/2027/0012. Both move to Operations · Lagos HQ from 01/02/2027 under Kemi Adebayo.

**Where HR, HOD and employee screens must say the same thing:**

| Flow | Employee side | HOD side | HR side |
| --- | --- | --- | --- |
| Leave 22/12 – 31/12 | Halima, E3 · 02–04, E3 · 14 | Bala, D2 · 01–07 | Record it, page 2 |
| Maternity from 04/01/2027 | Aisha | Ngozi | Record it, tell payroll, page 2 |
| Staff loan ₦600,000 | Halima, E4 · 02–04 | Bala, D4 · 01–05 | Approve / reject, page 2 |
| Car loan ₦2,400,000 | Halima, E4 · 26–33 | Bala, D4 · 06–09 | Approve / reject, page 2 |
| Phone number | Halima, E8 · 11, 35–36 | — | Approve / reject, page 2 |
| HMO family (Abdullahi) | Halima, E8 · 34, 37–38 | — | Approve / don't add yet, page 2 |
| Bank account change | Halima, E8 · 04, 07, 08 | — | Approve / reject, page 4 |
| Letter request | Halima, E6 · 03, 04, 10 | — | Issue / return, page 4 |
| Training: CRM admin | Halima, E12 · 03, 07, 11, 12 | Bala, D1 · 65–68 | Book her place, page 3 |
| Appraisal 2026 | Halima, E12 · 01, 02, 05 | Bala, D5 · 01, 04, 15, 16 | H11 · 01–06, page 5 |
| HR memo 0170 | — | Ngozi, D1 · 80–81 | H16 · 08–11, page 7 |
| Peace Uche's probation | — | Ngozi's review | Confirm / send back, page 3 |
| Requisition MCG/SAL/2026/029 | — | Ngozi, D3 · 02, 11–13 | Approve / send back, page 3; post the job, page 4 |
| Zainab's memo (MCG/OPS/2026/087) | — | Bala, through | Approve and sign / return, page 3 |
| Fatima's and Halima's transfers | Halima, E16 · 01–02 | Bala, D5 · 11–12 | Approve, page 3; letter, page 4 |
| Aisha's onboarding | Aisha, E18 | — | Payroll checks, page 4 |
| Kunle's query, hearing, appeal | Kunle, E10 · 01–20 | Ngozi | H6 · 01–20, page 6 |
| Improvement plan | Kunle, E12 · 18–21 | Ngozi, D5 · 18–20 | H11 · 07–09, page 5 |
| Resignation, clearance, settlement | Tunde, E11 · 01, 02, 07, 08 | Ngozi, D7 · 01–05 | H7 · 01–04, H14 · 04, page 6 |

---

## 7. Design rules (non-negotiable)

All of section 7 of the employee and HOD briefs applies. Icons in the HR menu (one icon, one meaning):

| Meaning | Icon |
| --- | --- |
| Dashboard (computer) / Home (phone) | SquaresFour / House |
| Approvals | Stamp |
| Staff (all staff) | Users |
| Memos | FileText |
| Me, your profile | UserCircle |
| Recruitment | Briefcase |
| Onboarding | UserPlus |
| Leave | CalendarBlank |
| Attendance | Clock |
| Performance and learning | Star |
| Employee relations | Gavel |
| Exit | UserMinus |
| Letters | Certificate |
| Reports | ChartBar |

Also:
- **Approved** results use the success alert, **not approved** the error alert, **sent back or returned** the amber "returned" result. Blue info is only for neutral information.
- **Spell out abbreviations** the first time on each screen (for example Industrial Training Fund (ITF), pay-as-you-earn (PAYE), customer records system (CRM)).
- **Desktop forms:** two fields per row.
- **Same information on phone and computer.** The phone may stack, but it never drops a field, a figure or a reason.
- **HR sees pay and bank details; heads of department never do** (PRD EMP-06). Anonymous reports stay anonymous: HR sees that one exists and who handles it, never what it says.

---

## 8. Done means

For each Section:
- [ ] Phone and computer match the Figma screenshots: layout, wording, figures.
- [ ] Every control goes where Figma says; every screen has a way back.
- [ ] Every outcome can be reached (approved, not approved, sent back, sent to the MD, error, empty, offline, plan), using the prototype controls where needed.
- [ ] For crossover flows, the employee and HOD prototypes show the exact reason, minute, date and amount HR entered.
- [ ] No text overflow at 360 px, 1366 px or 1440 px; focus visible; light and dark modes work.
- [ ] Phone tap targets are 44 px or more.
- [ ] Icons match the tables in this brief and the earlier briefs.

---

## 9. Still open (don't block on these)

- **MD, payroll, Finance, HR admin and compliance portals** are designed in later rounds. Use the prototype controls instead.
- **Open states for some dropdowns** on pages 5–7 aren't drawn yet. Build them the same way as the drawn ones (holiday date, memo date, course "Who", phone view switcher).
- **Calendar buttons:** the shared Calendar component's Cancel and Apply buttons are 40 px tall in Figma. Build them at 44 px.

---

## 10. Reservations log (team: fill this in)

| # | Who | Section / screen ID | What's the issue | Suggestion | Severity (blocker / should fix / nice to have) |
| --- | --- | --- | --- | --- | --- |
| 1 |  |  |  |  |  |
