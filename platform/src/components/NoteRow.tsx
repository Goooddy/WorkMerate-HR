// One notification row: round coloured icon, title, detail, time and an unread dot (S3 · 04, admin bell panel 88:1852).
import * as I from '@phosphor-icons/react'
import type { Note } from '../data/notifications'

const ICONS: Record<string, I.Icon> = {
  Stamp: I.StampIcon, HourglassMedium: I.HourglassMediumIcon, ChatText: I.ChatTextIcon, PaperPlaneTilt: I.PaperPlaneTiltIcon, Receipt: I.ReceiptIcon, Warning: I.WarningIcon,
  CheckCircle: I.CheckCircleIcon, XCircle: I.XCircleIcon, ArrowUUpLeft: I.ArrowUUpLeftIcon, Megaphone: I.MegaphoneIcon, Star: I.StarIcon,
  GraduationCap: I.GraduationCapIcon, HandCoins: I.HandCoinsIcon, FileText: I.FileTextIcon, MapPin: I.MapPinIcon,
  Gavel: I.GavelIcon, Briefcase: I.BriefcaseIcon, Bank: I.BankIcon, UserMinus: I.UserMinusIcon,
  UserFocus: I.UserFocusIcon, UserList: I.UserListIcon, FilePlus: I.FilePlusIcon, Certificate: I.CertificateIcon, Exam: I.ExamIcon, Tray: I.TrayIcon, Package: I.PackageIcon, Headset: I.HeadsetIcon, Percent: I.PercentIcon, CurrencyNgn: I.CurrencyNgnIcon, Flag: I.FlagIcon,
}

/** Lead circle colour by kind (S3 · 04): waiting = warning, messages = info, done = success, problems = error. */
const TONE: Record<string, string> = { Stamp: 'warning', ChatText: 'info', PaperPlaneTilt: 'info', ArrowUUpLeft: 'warning', Receipt: 'success', CheckCircle: 'success', Warning: 'error', XCircle: 'error' }

export function NoteRow({ n, onOpen, role }: { n: Note & { unread: boolean }; onOpen: () => void; role?: string }) {
  const Ic = ICONS[n.icon] ?? I.BellIcon
  return (
    <button className="lrow" role={role} style={{ alignItems: 'flex-start' }} onClick={onOpen}>
      <span className={`lead round ${TONE[n.icon] ?? ''}`}><Ic /></span>
      <span className="t">
        <span className="n">{n.title}{n.unread && <span className="sr-only"> (unread)</span>}</span>
        <span className="s">{n.sub}</span>
        <span className="small c3 num">{n.time}</span>
      </span>
      {n.unread && <span aria-hidden className="unread-dot" />}
    </button>
  )
}
