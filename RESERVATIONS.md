# Reservations log (from the build)

| # | Section / screen | Issue | What the prototype does |
| --- | --- | --- | --- |
| 1 | S2 · 04 Date of birth | Figma's example date of birth is 14/06/1994; the brief says Halima was born in 1996. | Uses 14/06/1994 (Figma wins). |
| 2 | S3 · 04 Notifications (Home › Bell) | The list shows approver items ("Pay run waiting for your approval", "Ibrahim Musa added a minute") and a ₦265,000.00 net pay, which don't fit Halima's employee story (net ₦233,270.50). | Shows the Figma list as designed. |
| 3 | E1 · 01 Home | "Last pay" uses the Money icon; the icon table says Payslips = Receipt. | Follows Figma (Money). |
| 4 | S1 · 04 Inactivity warning | The warning screen shows a different Home (AO avatar, 9 days, ₦265,000.00). | The warning is a sheet over whatever page she is on. |
| 5 | Top bar search (computer) | No search flow is designed. | The box accepts text but does nothing. |
| 6 | Prototype controls (brief §5) | Removed at the design owner's request (06/12). | Persona and plan come from the demo accounts; approver decisions are faked automatically. |
| 7 | E7 Clock in | Clock screens are dated Thursday 03/12/2026 and show 07:52, while Home (E1 · 01) is Friday 04/12/2026, clocked in at 07:56. | Pick one day for the whole story. Built as Figma shows. (should fix) |
| 8 | E7 · 06 | After clock-out with overtime, the frame still shows the "07:52 Clocked in" hero. | Built a "19:10 Clocked out" card with the overtime badge instead. (should fix) |
| 9 | E7 · 03 | "Ask Bala to record it" has no form or sent screen in Figma. | Shows a toast for now. Add a short form and a sent state. (nice to have) |
| 10 | E7 · 10 | "Earlier weeks" has no next screen. | Shows a toast. (nice to have) |
| 11 | E3 · 01 vs E3 · 09 | Leave cards say Sick 12 and Casual 3, the leave-type picker says Sick 10 and Casual 4. | Built from the cards. (should fix) |
| 12 | E8 · 04 vs E8 · 08 | In progress says "used from January 2027 pay"; approved says "from the December pay run". | Pick one. (should fix) |
| 13 | E6 · 04 vs E1 · 10 | The new letter and an older letter in the Requests list both have MCG/HR/2026/0145. | Give the new letter its own number. (nice to have) |
| 14 | E5 · 07 | "Left in savings ₦386,000.00" after withdrawing ₦100,000 from ₦260,000. | Built as ₦160,000.00. (should fix) |
| 15 | E5 · 05 | No approved or not-approved screens for a cooperative withdrawal. | The request stays waiting in the prototype. (nice to have) |
| 16 | Outcomes | Without prototype controls, "not approved" screens are shown on Kunle's account; everyone else gets approvals about 20 seconds after sending (or after first opening a seeded request). Bank change not approved (E8 · 07) can't be reached yet. | Confirm this is fine for testing. (nice to have) |
| 17 | Date picker | Goodness: stepping month by month was hard for other years. Tapping the month heading now opens a year list, then months; dates can also be typed. Weekends and holidays are struck out only on leave dates. | Add the year and month views to Figma. (should fix) |
| 18 | E2 · 13 / E2 · 14 | The December and January payslips start from the Payslips list, but the list (E2 · 01) only shows November back to July. | Added a "Coming next · preview" group on Halima's list with a preview note on each. (should fix) |
| 19 | E12 · 03 | Training "When" picker: only the CRM course has a duration line. | Shown only for CRM admin in February. (nice to have) |
| 20 | E13 · 08 | Expense approved names Bala Usman and ₦45,000.00, but the claim shown is Kunle's ₦120,000.00 hotel (approver Ngozi Eze). | The approved screen uses the claim's own approver and amount. (should fix) |
| 21 | E13 · 01 | The receipt photo has no first "take a photo" step. | The flow opens on the sample photo; Retake explains the camera. (nice to have) |
| 22 | E10 · 03 | Only the anonymous report has a sent screen. A grievance, or a named report, has none. | Shows a simple "Sent in confidence" page. (should fix) |
| 23 | E4 · 25 | Housing loan (2 guarantors) has no screens. | Built like the car loan with two guarantor fields. (nice to have) |
| 24 | E4 · 26 / people | Figma shows Zainab Ibrahim in Sales; the brief didn't say. | Zainab is now a sales officer in Kano under Ngozi Eze. (nice to have) |
| 25 | E4 · 27 | "If McGeorge charges interest (later)" is a future setting. | Not built. (nice to have) |
| 26 | S2 · privacy notice ("Before you start") | "I’ve read this" didn’t say what she agrees to, and "Agree and continue" worked before ticking. | Now reads "I understand how McGeorge Consulting Ltd uses my personal information, and I agree to it being used to run my employment, as set out above." The button stays off until ticked. (should fix) |
| 27 | E10 · 05 circular | "I’ve read and understood it" → "I confirm I have read and understood this circular". Confirm stays off until ticked. | (should fix) |
| 28 | E18 · step 7 sign documents | "I agree" → "I have read these documents and agree to be bound by them". Continue stays off until ticked. | (should fix) |
| 29 | E4 · 20 partner lender consent | → "I agree that McGeorge Consulting Ltd may share the details above with Amana Finance, only to assess this loan". Button was already off until ticked. | (should fix) |
| 30 | E2 · 10 / E2 · 12 NHF stop and join | "I understand" → "I understand that stopping NHF ends my monthly contribution from January 2027"; "I agree" → "I agree to this deduction and to McGeorge paying it to my NHF account". Both buttons stay off until ticked. | (should fix) |
| 31 | All screens with an upload (first seen on Rent relief › Proof) | A long file name from a phone camera (e.g. 1796520928891607678…jpg) pushed the whole page wider than the phone, so it scrolled sideways and the top bar was cut off. | File names now truncate with an ellipsis, form columns can't grow past the screen, and the page can never scroll sideways. Figma should show a long file name truncated in the file row. (should fix) |
| 32 | Phone top bar, every screen | Figma doesn't say whether the phone top bar scrolls away. Goodness asked for it to stay put so it's easy to navigate. | The phone top bar is now fixed at the top on every screen; the offline banner sits under it. Add "fixed on scroll" to the top bar component. (should fix) |
| 33 | Me › Refer someone (R3 · 01) | "I’ve told Ibrahim I’m referring him" is a consent box but the button wasn't tied to it. | Button stays off until ticked; wording: "I’ve told {name} I’m referring them, and they agreed to McGeorge contacting them about this job." (should fix) |
| 34 | Me › Resign › Exit survey (E11 · 05) | The 1–5 "Communication" rating under "How likely are you to recommend McGeorge" looks copied from the appraisal screen. | Built a 0–10 recommend scale instead. (should fix) |
| 35 | Me › Appraisals › Improvement plan (E12 · 20, 21) | No route in Figma to the "met" or "not met" outcome. | After Kunle sends a check-in comment, the plan resolves about 20 s later: Kunle gets "Targets not met" (his story). "Met" is built but only reachable for another person on a plan. (nice to have) |
| 36 | Me › Cooperative › Borrow (E5 · 13 – 21) | Guarantor declined and secretary not approved have no trigger. | Fatima Bako always declines (E5 · 20); choosing Sani Garba instead gets it approved. "Not approved" (E5 · 21) is built but has no trigger yet. The guarantor's own side (E5 · 17, 18) comes with batch 5. (nice to have) |
| 37 | Me › Leaving (E11 · 02) | "Certificate of service" and "Exit interview · book a time" rows have no next screen. | They show a short message instead of a page. (nice to have) |
| 38 | Top bar search (all screens) | Figma has the search bar but no design for results, recent searches or "no results", and nothing for the phone. The placeholder said "Search staff", but employees have no staff directory. | Built a stand-in: results under the bar on a computer and a full-screen search behind a search icon on the phone. Results are grouped into pages, memos, payslips and her requests, with recent searches and a "no results" message. Placeholder is now "Search pages, memos, payslips". Needs a proper design. (should fix) |
| 39 | Profile menu and every dropdown (top bar, Select fields, calendar heading) | The caret didn't change when the menu was open. | The caret now flips upward while its menu or list is open. Add an "open" state with a flipped caret to the dropdown and profile menu components. (should fix) |
| 40 | Profile menu, Me › Sign out, Your settings › Sign out | Sign out looked like any other option, but it's a danger action. | Sign out is now red (text and icon) with a red-tinted hover. Update the menu item and list row components with a danger variant. (should fix) |
