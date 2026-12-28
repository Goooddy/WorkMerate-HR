// Menu names are in Title Case: main words start with a capital; "and", "of", "for", "a" and "the" stay small.
// A page title or back link that repeats a menu name is written the way the menu writes it, so the two never drift apart.

/** Names in the phone's Me list, the account menu and Company settings. Side menus and bottom tabs add their own (Shell). */
const NAMES = new Map<string, string>()
export const nameMenus = (labels: string[]) => labels.forEach((l) => NAMES.set(l.toLowerCase(), l))

nameMenus([
  'My Profile', 'My Space', 'Switch to My Space', 'Notification Settings', 'Switch Workspace', 'Sign Out',
  'Personal Details', 'Bank Account', 'My Assets', 'Tax Reliefs', 'My Insurance', 'Refer Someone', 'Refer Someone for a Job',
  'Ask a Question', 'Sign-In and Security', 'Your Settings', 'Privacy and Consent', 'Delegate Approvals', 'Payroll Settings',
  'Company Settings', 'Approval Rules', 'Letters and Memos', 'Registry Numbers', 'Company Structure', 'Employer Profile',
  'Leave and Holidays', 'Group Companies', 'Data Protection',
])

/** "Pay runs" → "Pay Runs", "Team leave · calendar" → "Team Leave · calendar". Anything that isn't a menu name stays as it is. */
export function menuName<T>(text: T): T | string {
  if (typeof text !== 'string') return text
  const [name, ...rest] = text.split(' · ')
  const hit = NAMES.get(name.toLowerCase())
  return hit ? [hit, ...rest].join(' · ') : text
}
