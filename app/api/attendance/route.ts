import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAttendanceSheetForMonth } from '@/lib/queries'
import { CURRENT_YEAR, type AttendanceMark } from '@/lib/data'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const classroomId = Number(searchParams.get('classroomId'))
    const monthIndex = Number(searchParams.get('monthIndex') ?? 0)
    const year = Number(searchParams.get('year') ?? CURRENT_YEAR)
    if (!classroomId) {
      return NextResponse.json({ error: 'classroomId is required.' }, { status: 400 })
    }
    const sheet = await getAttendanceSheetForMonth(classroomId, monthIndex, year)
    return NextResponse.json({ sheet })
  } catch {
    return NextResponse.json({ error: 'Failed to load attendance.' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json()
    const classroomId = Number(body.classroomId)
    if (!classroomId) {
      return NextResponse.json({ error: 'classroomId is required.' }, { status: 400 })
    }

    const updates = Array.isArray(body.updates)
      ? (body.updates as { studentCode: string; date: string; mark: AttendanceMark }[])
      : [{ studentCode: String(body.studentCode), date: String(body.date), mark: body.mark as AttendanceMark }]

    const codes = Array.from(new Set(updates.map((u) => u.studentCode)))
    const students = await prisma.student.findMany({
      where: { code: { in: codes } },
      select: { id: true, code: true },
    })
    const codeToId = new Map(students.map((s) => [s.code, s.id]))

    await prisma.$transaction(async (tx) => {
      for (const u of updates) {
        const studentId = codeToId.get(u.studentCode)
        if (!studentId || !u.date) continue
        if (u.mark === null) {
          await tx.attendance.deleteMany({
            where: { studentId, classroomId, date: u.date },
          })
        } else {
          await tx.attendance.upsert({
            where: { studentId_classroomId_date: { studentId, classroomId, date: u.date } },
            update: { attended: u.mark === 'present' },
            create: { studentId, classroomId, date: u.date, attended: u.mark === 'present' },
          })
        }
      }
    })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed to save attendance.' }, { status: 500 })
  }
}
