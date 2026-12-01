import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getClassStudents, mapStudent } from '@/lib/queries'
import { CURRENT_MONTH_INDEX, CURRENT_YEAR, MONTHS } from '@/lib/data'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const classroomId = Number(searchParams.get('classroomId'))
    if (!classroomId) {
      return NextResponse.json({ students: [] })
    }
    const list = await getClassStudents(classroomId)
    return NextResponse.json({ students: list })
  } catch {
    return NextResponse.json({ error: 'Failed to load students.' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const classroomId = Number(body.classroomId)
    const name = String(body.name ?? '').trim()
    const form = String(body.form ?? 'Form 4').trim()
    const school = String(body.school ?? '').trim()
    const personalPhone = String(body.personalPhone ?? '').trim()
    const parentName = String(body.parentName ?? '').trim()
    const parentPhone = String(body.parentPhone ?? '').trim()
    const homeAddress = String(body.homeAddress ?? '').trim()
    const monthlyFee = Number(body.monthlyFee ?? 0)
    const rawSubjects = Array.isArray(body.subjects)
      ? body.subjects
      : String(body.subjects ?? '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)

    if (!classroomId || !name || !school || !parentName || !parentPhone || Number.isNaN(monthlyFee)) {
      return NextResponse.json({ error: 'Missing required student or class fields.' }, { status: 400 })
    }

    const classroom = await prisma.classroom.findUnique({ where: { id: classroomId } })
    if (!classroom) {
      return NextResponse.json({ error: 'Class not found.' }, { status: 404 })
    }

    const latest = await prisma.student.findFirst({ orderBy: { id: 'desc' }, select: { id: true } })
    const nextNum = (latest?.id ?? 0) + 1
    const code = `S${String(nextNum).padStart(3, '0')}`
    const joined = new Date().toISOString().slice(0, 10)

    const created = await prisma.$transaction(async (tx) => {
      const student = await tx.student.create({
        data: {
          code,
          name,
          classForm: form,
          subjects: JSON.stringify(rawSubjects),
          school,
          personalPhone,
          parentName,
          parentPhone,
          homeAddress,
          monthlyFee: Math.max(0, Math.round(monthlyFee)),
          joined,
          active: true,
        },
      })

      await tx.enrollment.create({
        data: {
          classroomId: classroom.id,
          studentId: student.id,
          joinedAt: joined,
          active: true,
        },
      })

      await tx.feeRecord.create({
        data: {
          code: `F-${classroom.code}-${code}-${CURRENT_MONTH_INDEX + 1}`,
          studentId: student.id,
          classroomId: classroom.id,
          monthIndex: CURRENT_MONTH_INDEX,
          year: CURRENT_YEAR,
          month: `${MONTHS[CURRENT_MONTH_INDEX]} ${CURRENT_YEAR}`,
          amount: student.monthlyFee,
          status: 'Pending',
        },
      })

      return student
    })

    return NextResponse.json({ student: mapStudent(created) }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create student.' }, { status: 500 })
  }
}
