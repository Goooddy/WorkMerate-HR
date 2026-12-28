// Salary bank accounts. An approved bank change request switches the account.
import type { AppState } from '../store/app'
import type { PersonaId } from './people'

export const START_BANK: Record<PersonaId, string> = {
  halima: 'GTBank ••••4412',
  kunle: 'Zenith Bank ••••2045',
  tunde: 'Zenith Bank ••••6620',
  zainab: 'UBA ••••6620',
  aisha: 'Access Bank ••••9034',
  peace: 'GTBank ••••5517',
  ngozi: 'Zenith Bank ••••5120',
  bala: 'Access Bank ••••3307',
  funke: 'Zenith Bank ••••6620',
  tolulope: 'First Bank ••••3307',
  ibrahim: 'Zenith Bank ••••5521',
  chidi: 'Access Bank ••••0913',
  adebayo: 'GTBank ••••7700',
  olumide: 'Zenith Bank ••••3025',
  yetunde: 'First Bank ••••3380',
  chiamaka: 'GTBank ••••6612',
  amaka: 'Zenith Bank ••••1904',
  oluwaseun: '—',
  platform: '—',
  emekan: '—',
}

export function currentBank(s: AppState) {
  const done = s.requests.filter((r) => r.persona === s.persona && r.type === 'bank' && r.status === 'approved')
  return done.length ? String(done[0].data?.to) : START_BANK[s.persona]
}

export const BANKS = ['Access Bank', 'Ecobank', 'Fidelity Bank', 'First Bank', 'GTBank', 'Kuda Microfinance Bank', 'Moniepoint Microfinance Bank', 'UBA', 'Zenith Bank']
