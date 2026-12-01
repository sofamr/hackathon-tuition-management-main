import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { CURRENT_MONTH_INDEX, CURRENT_YEAR, MONTHS } from '@/lib/data'

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session || session.role !== 'student') {
      return NextResponse.json({ error: 'Only students can join classes with a class code.' }, { status: 403 })
    }

    const body = await req.json()
    const rawCode = String(body.code ?? '').trim().toUpperCase()
    if (!rawCode) {
      return NextResponse.json({ error: 'Please enter a class code.' }, { status: 400 })
    }

    const classroom = await prisma.classroom.findUnique({
      where: { code: rawCode },
      include: {
        teacher: { select: { name: true } },
        _count: { select: { enrollments: true } },
      },
    })
    if (!classroom) {
      return NextResponse.json({ error: `No class found with code "${rawCode}".` }, { status: 404 })
    }

    const student = session.studentId
      ? await prisma.student.findUnique({ where: { id: session.studentId } })
      : await prisma.student.findUnique({ where: { userId: session.userId } })

    if (!student) {
      return NextResponse.json({ error: 'Student profile not found.' }, { status: 404 })
    }

    const existing = await prisma.enrollment.findUnique({
      where: { classroomId_studentId: { classroomId: classroom.id, studentId: student.id } },
    })

    if (existing) {
      return NextResponse.json({ error: `You are already enrolled in ${classroom.name}.` }, { status: 409 })
    }

    await prisma.$transaction(async (tx) => {
      await tx.enrollment.create({
        data: {
          classroomId: classroom.id,
          studentId: student.id,
          joinedAt: new Date().toISOString().slice(0, 10),
          active: true,
        },
      })

      await tx.feeRecord.upsert({
        where: {
          studentId_classroomId_monthIndex_year: {
            studentId: student.id,
            classroomId: classroom.id,
            monthIndex: CURRENT_MONTH_INDEX,
            year: CURRENT_YEAR,
          },
        },
        update: {},
        create: {
          code: `F-${classroom.code}-${student.code}-${CURRENT_MONTH_INDEX + 1}`,
          studentId: student.id,
          classroomId: classroom.id,
          monthIndex: CURRENT_MONTH_INDEX,
          year: CURRENT_YEAR,
          month: `${MONTHS[CURRENT_MONTH_INDEX]} ${CURRENT_YEAR}`,
          amount: classroom.monthlyFee,
          status: 'Pending',
        },
      })
    })

    return NextResponse.json(
      {
        classroom: {
          id: classroom.id,
          code: classroom.code,
          name: classroom.name,
          subject: classroom.subject,
          formLevel: classroom.formLevel,
          classType: classroom.classType,
          scheduleText: classroom.scheduleText,
          venue: classroom.venue,
          monthlyFee: classroom.monthlyFee,
          description: classroom.description,
          teacherId: classroom.teacherId,
          teacherName: classroom.teacher.name,
          studentCount: classroom._count.enrollments + 1,
        },
      },
      { status: 201 },
    )
  } catch {
    return NextResponse.json({ error: 'Failed to join class.' }, { status: 500 })
  }
}
