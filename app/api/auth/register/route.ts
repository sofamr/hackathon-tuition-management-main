import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, setSessionCookie } from '@/lib/auth'
import { CURRENT_MONTH_INDEX, CURRENT_YEAR, MONTHS } from '@/lib/data'
import { parseRole } from '@/lib/role'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const name = String(body.name ?? '').trim()
    const email = String(body.email ?? '').trim().toLowerCase()
    const phone = String(body.phone ?? '').trim()
    const password = String(body.password ?? '')
    const role = parseRole(body.role)
    const state = String(body.state ?? 'Selangor').trim()
    const form = String(body.form ?? 'Form 5').trim()
    const school = String(body.school ?? 'SMK').trim() || 'SMK'
    const parentName = String(body.parentName ?? 'Guardian').trim() || 'Guardian'
    const parentPhone = String(body.parentPhone ?? phone).trim() || phone
    const homeAddress = String(body.homeAddress ?? '').trim()
    const classCode = String(body.classCode ?? '').trim().toUpperCase()

    if (!name || !email || password.length < 8) {
      return NextResponse.json(
        { error: 'Please provide your name, email, and a password of at least 8 characters.' },
        { status: 400 },
      )
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 })
    }

    let classroomToJoin: { id: number; code: string; monthlyFee: number } | null = null
    if (role === 'student' && classCode) {
      classroomToJoin = await prisma.classroom.findUnique({
        where: { code: classCode },
        select: { id: true, code: true, monthlyFee: true },
      })
      if (!classroomToJoin) {
        return NextResponse.json({ error: `No class found with code "${classCode}".` }, { status: 404 })
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash: hashPassword(password),
          role,
          phone,
          state,
        },
      })

      let studentId: number | null = null
      if (role === 'student') {
        const latest = await tx.student.findFirst({ orderBy: { id: 'desc' }, select: { id: true } })
        const code = `S${String((latest?.id ?? 0) + 1).padStart(3, '0')}`
        const joined = new Date().toISOString().slice(0, 10)
        const student = await tx.student.create({
          data: {
            code,
            userId: user.id,
            name,
            classForm: form,
            subjects: JSON.stringify([]),
            school,
            personalPhone: phone,
            parentName,
            parentPhone,
            homeAddress,
            monthlyFee: classroomToJoin?.monthlyFee ?? 150,
            joined,
            active: true,
          },
        })
        studentId = student.id

        if (classroomToJoin) {
          await tx.enrollment.create({
            data: {
              classroomId: classroomToJoin.id,
              studentId: student.id,
              joinedAt: joined,
              active: true,
            },
          })
          await tx.feeRecord.create({
            data: {
              code: `F-${classroomToJoin.code}-${code}-${CURRENT_MONTH_INDEX + 1}`,
              studentId: student.id,
              classroomId: classroomToJoin.id,
              monthIndex: CURRENT_MONTH_INDEX,
              year: CURRENT_YEAR,
              month: `${MONTHS[CURRENT_MONTH_INDEX]} ${CURRENT_YEAR}`,
              amount: classroomToJoin.monthlyFee,
              status: 'Pending',
            },
          })
        }
      }

      return { user, studentId }
    })

    await setSessionCookie({
      userId: result.user.id,
      role,
      name: result.user.name,
      email: result.user.email,
      studentId: result.studentId,
    })

    return NextResponse.json(
      {
        ok: true,
        role,
        redirectTo: role === 'teacher' ? '/teacher' : '/student',
      },
      { status: 201 },
    )
  } catch {
    return NextResponse.json({ error: 'Unable to create account.' }, { status: 500 })
  }
}
