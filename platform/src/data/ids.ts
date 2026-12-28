// Statutory numbers of each demo person. They are always masked on screen.
import { PEOPLE, type PersonaId } from './people'

export const IDS: Record<PersonaId, { tin: string; nin: string; bvn: string; office: string }> = {
  halima: { tin: '2290018830', nin: '70451224417', bvn: '22198742291', office: 'Kano State Internal Revenue Service' },
  kunle: { tin: '1180045521', nin: '61230987714', bvn: '22145530098', office: 'Lagos State Internal Revenue Service' },
  tunde: { tin: '2290032290', nin: '58812345509', bvn: '22100988321', office: 'Kano State Internal Revenue Service' },
  zainab: { tin: '2290031177', nin: '74419023361', bvn: '22233109845', office: 'Kano State Internal Revenue Service' },
  aisha: { tin: '2290077120', nin: '80120994431', bvn: '22198743561', office: 'Kano State Internal Revenue Service' },
  peace: { tin: '2290081377', nin: '80120995518', bvn: '22198750214', office: 'Lagos State Internal Revenue Service' },
  ngozi: { tin: '1180011274', nin: '51120334981', bvn: '22100432215', office: 'Lagos State Internal Revenue Service' },
  bala: { tin: '2290010455', nin: '49981221034', bvn: '22100512876', office: 'Kano State Internal Revenue Service' },
  funke: { tin: '2290061183', nin: '50013448210', bvn: '22100733519', office: 'Lagos State Internal Revenue Service' },
  tolulope: { tin: '2318840276', nin: '61205539812', bvn: '22388104526', office: 'Lagos State Internal Revenue Service' },
  ibrahim: { tin: '2318807731', nin: '61205582214', bvn: '22388190375', office: 'Lagos State Internal Revenue Service' },
  chidi: { tin: '2318811402', nin: '61205501973', bvn: '22388120944', office: 'Lagos State Internal Revenue Service' },
  adebayo: { tin: '2318800215', nin: '61205500118', bvn: '22388100027', office: 'Lagos State Internal Revenue Service' },
  olumide: { tin: '2318800215', nin: '61205500118', bvn: '22388100027', office: 'Lagos State Internal Revenue Service' },
  yetunde: { tin: '2318815526', nin: '61205583307', bvn: '22388194416', office: 'Kano State Internal Revenue Service' },
  chiamaka: { tin: '2318816640', nin: '61205584125', bvn: '22388195508', office: 'Lagos State Internal Revenue Service' },
  amaka: { tin: '2318812973', nin: '61205582960', bvn: '22388191132', office: 'Lagos State Internal Revenue Service' },
  oluwaseun: { tin: '—', nin: '—', bvn: '—', office: '—' },
  platform: { tin: '—', nin: '—', bvn: '—', office: '—' },
  emekan: { tin: '—', nin: '—', bvn: '—', office: '—' },
}

/** PAYE goes to the state where someone lives: Kano for the Kano branch, Lagos for the rest. */
export const taxOffice = (id: PersonaId) => (PEOPLE[id].location.startsWith('Kano') ? 'Kano State Internal Revenue Service' : 'Lagos State Internal Revenue Service')
export const maskedTaxId = (id: PersonaId) => `••••••${IDS[id].tin.slice(-4)}`
