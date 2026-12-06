# Reservations log (from the build)

| # | Section / screen | Issue | What the prototype does |
| --- | --- | --- | --- |
| 1 | S2 · 04 Date of birth | Figma's example date of birth is 14/06/1994; the brief says Halima was born in 1996. | Uses 14/06/1994 (Figma wins). |
| 2 | S3 · 04 Notifications (Home › Bell) | The list shows approver items ("Pay run waiting for your approval", "Ibrahim Musa added a minute") and a ₦265,000.00 net pay, which don't fit Halima's employee story (net ₦233,270.50). | Shows the Figma list as designed. |
| 3 | E1 · 01 Home | "Last pay" uses the Money icon; the icon table says Payslips = Receipt. | Follows Figma (Money). |
| 4 | S1 · 04 Inactivity warning | The warning screen shows a different Home (AO avatar, 9 days, ₦265,000.00). | The warning is a sheet over whatever page she is on. |
| 5 | Top bar search (computer) | No search flow is designed. | The box accepts text but does nothing. |
| 6 | Prototype controls (brief §5) | Removed at the design owner's request (06/12). | Persona and plan come from the demo accounts; approver decisions are faked automatically. |
| 7 | Claude | E7 Clock in | Clock screens are dated Thursday 03/12/2026 and show 07:52, while Home (E1 · 01) is Friday 04/12/2026, clocked in at 07:56. | Pick one day for the whole story. Built as Figma shows. | should fix |
| 8 | Claude | E7 · 06 | After clock-out with overtime, the frame still shows the "07:52 Clocked in" hero. | Built a "19:10 Clocked out" card with the overtime badge instead. | should fix |
| 9 | Claude | E7 · 03 | "Ask Bala to record it" has no form or sent screen in Figma. | Shows a toast for now. Add a short form and a sent state. | nice to have |
| 10 | Claude | E7 · 10 | "Earlier weeks" has no next screen. | Shows a toast. | nice to have |
| 11 | Claude | E3 · 01 vs E3 · 09 | Leave cards say Sick 12 and Casual 3, the leave-type picker says Sick 10 and Casual 4. | Built from the cards. | should fix |
| 12 | Claude | E8 · 04 vs E8 · 08 | In progress says "used from January 2027 pay"; approved says "from the December pay run". | Pick one. | should fix |
| 13 | Claude | E6 · 04 vs E1 · 10 | The new letter and an older letter in the Requests list both have MCG/HR/2026/0145. | Give the new letter its own number. | nice to have |
| 14 | Claude | E5 · 07 | "Left in savings ₦386,000.00" after withdrawing ₦100,000 from ₦260,000. | Built as ₦160,000.00. | should fix |
| 15 | Claude | E5 · 05 | No approved or not-approved screens for a cooperative withdrawal. | The request stays waiting in the prototype. | nice to have |
| 16 | Claude | Outcomes | Without prototype controls, "not approved" screens are shown on Kunle's account; everyone else gets approvals about 20 seconds after sending (or after first opening a seeded request). Bank change not approved (E8 · 07) can't be reached yet. | Confirm this is fine for testing. | nice to have |
| 17 | Claude | Date picker | Goodness: stepping month by month was hard for other years. Tapping the month heading now opens a year list, then months; dates can also be typed. Weekends and holidays are struck out only on leave dates. | Add the year and month views to Figma. | should fix |
