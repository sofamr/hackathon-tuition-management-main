import { prisma } from './prisma'
import { CURRENT_MONTH_INDEX, CURRENT_YEAR, MONTHS, type FeeStatus } from './data'

export async function attendanceRateForMonth(classroomId: number, monthIndex: number, year = CURRENT_YEAR) {
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`
  const rows = await prisma.attendance.findMany({
    where: { classroomId, date: { startsWith: prefix } },
    select: { attended: true },
  })
  if (rows.length === 0) return 0
  const present = rows.filter((r) => r.attended).length
  return Math.round((present / rows.length) * 100)
}

export async function getClassSummary(classroomId: number) {
  const [enrollments, feeRecords, lastRate, prevRate] = await Promise.all([
    prisma.enrollment.findMany({
      where: { classroomId },
      include: { student: true },
    }),
    prisma.feeRecord.findMany({
      where: { classroomId, year: CURRENT_YEAR },
      include: { student: { select: { code: true, name: true, classForm: true } } },
    }),
    attendanceRateForMonth(classroomId, CURRENT_MONTH_INDEX - 1),
    attendanceRateForMonth(classroomId, CURRENT_MONTH_INDEX - 2),
  ])

  const active = enrollments.filter((e) => e.active && e.student.active)
  const currentMonth = `${MONTHS[CURRENT_MONTH_INDEX]} ${CURRENT_YEAR}`
  const thisMonth = feeRecords.filter((f) => f.month === currentMonth)
  const collected = thisMonth.filter((f) => f.status === 'Paid').reduce((a, f) => a + f.amount, 0)
  const outstandingRecords = feeRecords
    .filter((f) => f.status !== 'Paid')
    .map((f) => ({
      id: f.code,
      studentId: f.student.code,
      studentName: f.student.name,
      studentForm: f.student.classForm,
      month: f.month,
      amount: f.amount,
      status: f.status as FeeStatus,
    }))
  const outstanding = outstandingRecords.reduce((a, f) => a + f.amount, 0)
  const lastMonthIndex = CURRENT_MONTH_INDEX - 1

  const monthlyCollections = MONTHS.map((m) => {
    const value = feeRecords
      .filter((f) => f.month === `${m} ${CURRENT_YEAR}` && f.status === 'Paid')
      .reduce((a, f) => a + f.amount, 0)
    return { label: m, value }
  })

  return {
    totalStudents: active.length,
    newThisYear: enrollments.length,
    attendanceRate: lastRate,
    prevAttendanceRate: prevRate,
    attendanceMonth: MONTHS[lastMonthIndex],
    collected,
    expected: thisMonth.reduce((a, f) => a + f.amount, 0),
    outstanding,
    outstandingCount: outstandingRecords.length,
    monthlyCollections,
    outstandingRecords,
  }
}
