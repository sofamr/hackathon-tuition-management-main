import { prisma } from './prisma'
import { getSession } from './auth'
import {
  CURRENT_YEAR,
  getClassDates,
  MONTHS,
  type AnnouncementRecord,
  type AttendanceMark,
  type BookingRecord,
  type BookingStatus,
  type CalendarEventRecord,
  type CalendarEventType,
  type ClassroomRecord,
  type FeeRecord,
  type FeeStatus,
  type MaterialRecord,
  type ReceiptRecord,
  type ReceiptStatus,
  type Student,
} from './data'

export function parseSubjects(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.map(String)
  } catch {
    // fallback if comma-separated
  }
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

export function mapStudent(row: {
  id: number
  code: string
  name: string
  classForm: string
  subjects: string
  school: string
  personalPhone: string
  parentName: string
  parentPhone: string
  homeAddress: string
  monthlyFee: number
  joined: string
  active: boolean
}): Student {
  return {
    id: row.code,
    dbId: row.id,
    name: row.name,
    form: row.classForm,
    subjects: parseSubjects(row.subjects),
    school: row.school,
    personalPhone: row.personalPhone,
    parentName: row.parentName,
    parentPhone: row.parentPhone,
    homeAddress: row.homeAddress,
    monthlyFee: row.monthlyFee,
    joined: row.joined,
    active: row.active,
  }
}

export async function getActiveTeacherUser() {
  const session = await getSession()
  if (!session || session.role !== 'teacher') return null
  return prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true, state: true, phone: true },
  })
}

export async function getActiveStudentProfile(): Promise<Student | null> {
  const session = await getSession()
  if (!session || session.role !== 'student') return null
  if (session.studentId) {
    const byId = await prisma.student.findUnique({ where: { id: session.studentId } })
    if (byId) return mapStudent(byId)
  }
  const byUser = await prisma.student.findUnique({ where: { userId: session.userId } })
  return byUser ? mapStudent(byUser) : null
}

export async function getTeacherClasses(teacherId: number): Promise<ClassroomRecord[]> {
  const rows = await prisma.classroom.findMany({
    where: { teacherId },
    include: {
      teacher: { select: { name: true } },
      _count: { select: { enrollments: true } },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  })
  return rows.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    subject: c.subject,
    formLevel: c.formLevel,
    classType: c.classType as 'Group' | 'Personal',
    scheduleText: c.scheduleText,
    venue: c.venue,
    monthlyFee: c.monthlyFee,
    description: c.description,
    teacherId: c.teacherId,
    teacherName: c.teacher.name,
    studentCount: c._count.enrollments,
  }))
}

export async function getStudentEnrolledClasses(studentId: number): Promise<ClassroomRecord[]> {
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId, active: true },
    include: {
      classroom: {
        include: {
          teacher: { select: { name: true } },
          _count: { select: { enrollments: true } },
        },
      },
    },
    orderBy: { id: 'desc' },
  })
  return enrollments.map(({ classroom: c }) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    subject: c.subject,
    formLevel: c.formLevel,
    classType: c.classType as 'Group' | 'Personal',
    scheduleText: c.scheduleText,
    venue: c.venue,
    monthlyFee: c.monthlyFee,
    description: c.description,
    teacherId: c.teacherId,
    teacherName: c.teacher.name,
    studentCount: c._count.enrollments,
  }))
}

export async function getClassroomById(classroomId: number): Promise<ClassroomRecord | null> {
  const c = await prisma.classroom.findUnique({
    where: { id: classroomId },
    include: {
      teacher: { select: { name: true } },
      _count: { select: { enrollments: true } },
    },
  })
  if (!c) return null
  return {
    id: c.id,
    code: c.code,
    name: c.name,
    subject: c.subject,
    formLevel: c.formLevel,
    classType: c.classType as 'Group' | 'Personal',
    scheduleText: c.scheduleText,
    venue: c.venue,
    monthlyFee: c.monthlyFee,
    description: c.description,
    teacherId: c.teacherId,
    teacherName: c.teacher.name,
    studentCount: c._count.enrollments,
  }
}

export async function getClassStudents(classroomId: number, ascending = false): Promise<Student[]> {
  const enrollments = await prisma.enrollment.findMany({
    where: { classroomId },
    include: { student: true },
    orderBy: ascending ? { student: { code: 'asc' } } : { id: 'desc' },
  })
  return enrollments.map((e) => ({
    ...mapStudent(e.student),
    active: e.active && e.student.active,
  }))
}

export async function getClassFeeRecords(classroomId: number): Promise<FeeRecord[]> {
  const rows = await prisma.feeRecord.findMany({
    where: { classroomId },
    include: { student: { select: { code: true } } },
    orderBy: [{ year: 'asc' }, { monthIndex: 'asc' }, { studentId: 'asc' }],
  })
  return rows.map((r) => ({
    id: r.code,
    dbId: r.id,
    studentId: r.student.code,
    studentDbId: r.studentId,
    classroomId: r.classroomId,
    monthIndex: r.monthIndex,
    year: r.year,
    month: r.month,
    amount: r.amount,
    paymentDate: r.paymentDate,
    status: r.status as FeeStatus,
  }))
}

export async function getAttendanceSheetForMonth(
  classroomId: number,
  monthIndex: number,
  year = CURRENT_YEAR,
): Promise<Record<string, Record<string, AttendanceMark>>> {
  const enrollments = await prisma.enrollment.findMany({
    where: { classroomId, active: true },
    include: { student: { select: { id: true, code: true, active: true } } },
    orderBy: { student: { code: 'asc' } },
  })
  const students = enrollments.map((e) => e.student).filter((s) => s.active)
  const dates = getClassDates(monthIndex, year)
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`
  const rows = await prisma.attendance.findMany({
    where: { classroomId, date: { startsWith: prefix } },
  })

  const byKey = new Map<string, boolean>()
  rows.forEach((r) => byKey.set(`${r.studentId}:${r.date}`, r.attended))

  const result: Record<string, Record<string, AttendanceMark>> = {}
  for (const s of students) {
    result[s.code] = {}
    for (const d of dates) {
      const val = byKey.get(`${s.id}:${d}`)
      result[s.code][d] = val === undefined ? null : val ? 'present' : 'absent'
    }
  }
  return result
}

export async function getStudentYearlyAttendance(
  studentDbId: number,
  classroomId: number,
  year = CURRENT_YEAR,
) {
  const rows = await prisma.attendance.findMany({
    where: { studentId: studentDbId, classroomId, date: { startsWith: `${year}-` } },
  })
  const byMonth = new Map<number, Map<string, AttendanceMark>>()
  for (let i = 0; i < 12; i++) {
    byMonth.set(i, new Map())
    for (const d of getClassDates(i, year)) {
      byMonth.get(i)!.set(d, null)
    }
  }
  for (const r of rows) {
    const monthPart = Number(r.date.slice(5, 7)) - 1
    if (byMonth.has(monthPart)) {
      byMonth.get(monthPart)!.set(r.date, r.attended ? 'present' : 'absent')
    }
  }

  const sheets = MONTHS.map((_, mi) => Object.fromEntries(byMonth.get(mi)!.entries()))
  const yearly = MONTHS.map((month, mi) => {
    const marks = Object.values(sheets[mi]).filter((m) => m !== null)
    const present = marks.filter((m) => m === 'present').length
    return {
      month,
      present,
      total: marks.length,
      rate: marks.length ? Math.round((present / marks.length) * 100) : 0,
    }
  })

  return { sheets, yearly }
}

export async function getReceipts(filter: { classroomId?: number; studentDbId?: number }): Promise<ReceiptRecord[]> {
  const rows = await prisma.receipt.findMany({
    where: {
      ...(filter.classroomId ? { classroomId: filter.classroomId } : {}),
      ...(filter.studentDbId ? { studentId: filter.studentDbId } : {}),
    },
    include: { student: { select: { code: true, name: true } } },
    orderBy: [{ id: 'desc' }],
  })
  return rows.map((r) => ({
    id: r.id,
    uploadDate: r.uploadDate,
    feesMonthDate: r.feesMonthDate,
    refNo: r.refNo,
    senderBankName: r.senderBankName,
    amount: r.amount,
    notes: r.notes,
    fileUrl: r.fileUrl,
    status: r.status as ReceiptStatus,
    studentId: r.studentId,
    studentCode: r.student.code,
    studentName: r.student.name,
    classroomId: r.classroomId,
    feeRecordId: r.feeRecordId,
  }))
}

export async function getBookings(filter: { classroomId?: number; studentDbId?: number }): Promise<BookingRecord[]> {
  const rows = await prisma.tuitionBooking.findMany({
    where: {
      ...(filter.classroomId ? { classroomId: filter.classroomId } : {}),
      ...(filter.studentDbId ? { studentId: filter.studentDbId } : {}),
    },
    include: { student: { select: { code: true, name: true, classForm: true } } },
    orderBy: [{ datetime: 'asc' }, { id: 'desc' }],
  })
  return rows.map((b) => ({
    id: b.id,
    studentId: b.studentId,
    studentCode: b.student.code,
    studentName: b.student.name,
    studentForm: b.student.classForm,
    classroomId: b.classroomId,
    datetime: b.datetime,
    subject: b.subject,
    durationMins: b.durationMins,
    price: b.price,
    notes: b.notes,
    status: b.status as BookingStatus,
  }))
}

export async function getMaterials(classroomId: number): Promise<MaterialRecord[]> {
  const rows = await prisma.material.findMany({
    where: { classroomId },
    orderBy: [{ uploadDate: 'desc' }, { id: 'desc' }],
  })
  return rows.map((m) => ({
    id: m.id,
    uploadDate: m.uploadDate,
    uploadName: m.uploadName,
    subject: m.subject,
    formLevel: m.formLevel,
    description: m.description,
    fileUrl: m.fileUrl,
    classroomId: m.classroomId,
  }))
}

export async function getAnnouncements(classroomId: number): Promise<AnnouncementRecord[]> {
  return prisma.announcement.findMany({
    where: { classroomId },
    orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
  })
}

export async function getCalendarEvents(classroomId: number): Promise<CalendarEventRecord[]> {
  const rows = await prisma.calendarEvent.findMany({
    where: { classroomId },
    orderBy: [{ date: 'asc' }, { id: 'asc' }],
  })
  return rows.map((e) => ({
    ...e,
    eventType: e.eventType as CalendarEventType,
  }))
}
