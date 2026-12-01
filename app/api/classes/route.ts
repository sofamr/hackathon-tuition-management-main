import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { generateUniqueClassCode } from '@/lib/class-code'
import { getStudentEnrolledClasses, getTeacherClasses } from '@/lib/queries'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
    }
    if (session.role === 'teacher') {
      const classes = await getTeacherClasses(session.userId)
      return NextResponse.json({ classes })
    }
    const student = session.studentId
      ? await prisma.student.findUnique({ where: { id: session.studentId } })
      : await prisma.student.findUnique({ where: { userId: session.userId } })
    const classes = student ? await getStudentEnrolledClasses(student.id) : []
    return NextResponse.json({ classes })
  } catch {
    return NextResponse.json({ error: 'Failed to load classes.' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session || session.role !== 'teacher') {
      return NextResponse.json({ error: 'Only teachers can create classes.' }, { status: 403 })
    }

    const body = await req.json()
    const name = String(body.name ?? '').trim()
    const subject = String(body.subject ?? '').trim()
    const formLevel = String(body.formLevel ?? 'Form 5').trim()
    const classType = body.classType === 'Personal' ? 'Personal' : 'Group'
    const scheduleText = String(body.scheduleText ?? '').trim()
    const venue = String(body.venue ?? '').trim()
    const monthlyFee = Number(body.monthlyFee ?? 150)
    const description = String(body.description ?? '').trim()

    if (!name || !subject || Number.isNaN(monthlyFee)) {
      return NextResponse.json({ error: 'Class name, subject, and monthly fee are required.' }, { status: 400 })
    }

    const code = await generateUniqueClassCode()
    const created = await prisma.classroom.create({
      data: {
        code,
        name,
        subject,
        formLevel,
        classType,
        scheduleText,
        venue,
        monthlyFee: Math.max(0, Math.round(monthlyFee)),
        description,
        teacherId: session.userId,
      },
      include: {
        teacher: { select: { name: true } },
        _count: { select: { enrollments: true } },
      },
    })

    return NextResponse.json(
      {
        classroom: {
          id: created.id,
          code: created.code,
          name: created.name,
          subject: created.subject,
          formLevel: created.formLevel,
          classType: created.classType as 'Group' | 'Personal',
          scheduleText: created.scheduleText,
          venue: created.venue,
          monthlyFee: created.monthlyFee,
          description: created.description,
          teacherId: created.teacherId,
          teacherName: created.teacher.name,
          studentCount: created._count.enrollments,
        },
      },
      { status: 201 },
    )
  } catch {
    return NextResponse.json({ error: 'Failed to create class.' }, { status: 500 })
  }
}
