export type FeeStatus = 'Paid' | 'Pending' | 'Overdue'
export type AttendanceMark = 'present' | 'absent' | null
export type ReceiptStatus = 'Pending' | 'Verified' | 'Rejected'
export type BookingStatus = 'Requested' | 'Approved' | 'Declined' | 'Completed'
export type CalendarEventType = 'Group Class' | 'Personal Tuition' | 'Holiday'

export type ClassroomRecord = {
  id: number
  code: string
  name: string
  subject: string
  formLevel: string
  classType: 'Group' | 'Personal'
  scheduleText: string
  venue: string
  monthlyFee: number
  description: string
  teacherId: number
  teacherName: string
  studentCount: number
}

export type Student = {
  id: string
  dbId?: number
  name: string
  form: string
  subjects: string[]
  school: string
  personalPhone: string
  parentName: string
  parentPhone: string
  homeAddress: string
  monthlyFee: number
  joined: string
  active: boolean
}

export type FeeRecord = {
  id: string
  dbId?: number
  studentId: string
  studentDbId?: number
  classroomId: number
  monthIndex: number
  year: number
  month: string
  amount: number
  paymentDate: string | null
  status: FeeStatus
}

export type ReceiptRecord = {
  id: number
  uploadDate: string
  feesMonthDate: string
  refNo: string
  senderBankName: string
  amount: number
  notes: string
  fileUrl: string | null
  status: ReceiptStatus
  studentId: number
  studentCode: string
  studentName: string
  classroomId: number
  feeRecordId: number | null
}

export type BookingRecord = {
  id: number
  studentId: number
  studentCode: string
  studentName: string
  studentForm: string
  classroomId: number
  datetime: string
  subject: string
  durationMins: number
  price: number
  notes: string
  status: BookingStatus
}

export type MaterialRecord = {
  id: number
  uploadDate: string
  uploadName: string
  subject: string
  formLevel: string
  description: string
  fileUrl: string
  classroomId: number
}

export type AnnouncementRecord = {
  id: number
  title: string
  content: string
  audience: string
  pinned: boolean
  createdAt: string
  classroomId: number
}

export type CalendarEventRecord = {
  id: number
  title: string
  date: string
  time: string
  eventType: CalendarEventType
  venue: string
  notes: string
  classroomId: number
}

export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

export const STATES = [
  'Johor', 'Kedah', 'Kelantan', 'Kuala Lumpur', 'Labuan', 'Melaka', 'Negeri Sembilan', 'Pahang',
  'Perak', 'Perlis', 'Pulau Pinang', 'Putrajaya', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu',
] as const

export const CURRENT_YEAR = 2026
export const CURRENT_MONTH_INDEX = 11

/** Tuesday & Thursday + Saturday class dates for a given month of the year. */
export function getClassDates(monthIndex: number, year = CURRENT_YEAR): string[] {
  const dates: string[] = []
  const days = new Date(year, monthIndex + 1, 0).getDate()
  for (let d = 1; d <= days; d++) {
    const day = new Date(year, monthIndex, d).getDay()
    if (day === 2 || day === 4 || day === 6) {
      dates.push(`${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`)
    }
  }
  return dates
}

export function formatRM(value: number) {
  return new Intl.NumberFormat('en-MY', {
    style: 'currency',
    currency: 'MYR',
    minimumFractionDigits: 2,
  })
    .format(value)
    .replace('MYR', 'RM')
}

export function formatDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function initials(name: string) {
  return name
    .replace(/\b(binti|bin|a\/p|a\/l)\b/gi, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
}
