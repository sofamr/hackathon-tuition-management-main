import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getActiveStudentProfile, getBookings } from '@/lib/queries'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const classroomId = searchParams.get('classroomId') ? Number(searchParams.get('classroomId')) : undefined
    const studentDbId = searchParams.get('studentDbId') ? Number(searchParams.get('studentDbId')) : undefined
    const bookings = await getBookings({ classroomId, studentDbId })
    return NextResponse.json({ bookings })
  } catch {
    return NextResponse.json({ error: 'Failed to load tuition bookings.' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const classroomId = Number(body.classroomId ?? 0)
    const datetime = String(body.datetime ?? '').trim()
    const subject = String(body.subject ?? '').trim()
    const durationMins = Number(body.durationMins ?? 60)
    const price = Number(body.price ?? 60)
    const notes = String(body.notes ?? '').trim()
    const studentCode = String(body.studentCode ?? '').trim()
    const status = String(body.status ?? 'Requested')

    if (!classroomId || !datetime || !subject || Number.isNaN(price)) {
      return NextResponse.json({ error: 'Class, date/time, subject, and price are required.' }, { status: 400 })
    }

    const student = studentCode
      ? await prisma.student.findUnique({ where: { code: studentCode } })
      : await (async () => {
          const active = await getActiveStudentProfile()
          return active?.dbId ? prisma.student.findUnique({ where: { id: active.dbId } }) : null
        })()

    if (!student) {
      return NextResponse.json({ error: 'Student not found.' }, { status: 404 })
    }

    const created = await prisma.tuitionBooking.create({
      data: {
        studentId: student.id,
        classroomId,
        datetime,
        subject,
        durationMins: Number.isNaN(durationMins) ? 60 : durationMins,
        price: Math.max(0, Math.round(price)),
        notes,
        status: ['Requested', 'Approved', 'Declined', 'Completed'].includes(status) ? status : 'Requested',
      },
      include: { student: { select: { code: true, name: true, classForm: true } } },
    })

    return NextResponse.json(
      {
        booking: {
          id: created.id,
          studentId: created.studentId,
          studentCode: created.student.code,
          studentName: created.student.name,
          studentForm: created.student.classForm,
          classroomId: created.classroomId,
          datetime: created.datetime,
          subject: created.subject,
          durationMins: created.durationMins,
          price: created.price,
          notes: created.notes,
          status: created.status,
        },
      },
      { status: 201 },
    )
  } catch {
    return NextResponse.json({ error: 'Failed to create tuition booking.' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const id = Number(body.id)
    const status = body.status ? String(body.status) : undefined
    const price = body.price !== undefined ? Number(body.price) : undefined

    if (!id) {
      return NextResponse.json({ error: 'Booking ID is required.' }, { status: 400 })
    }

    const data: Record<string, unknown> = {}
    if (status && ['Requested', 'Approved', 'Declined', 'Completed'].includes(status)) {
      data.status = status
    }
    if (price !== undefined && !Number.isNaN(price)) {
      data.price = Math.max(0, Math.round(price))
    }

    const updated = await prisma.tuitionBooking.update({ where: { id }, data })
    return NextResponse.json({ booking: updated })
  } catch {
    return NextResponse.json({ error: 'Failed to update booking.' }, { status: 500 })
  }
}
