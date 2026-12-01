import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCalendarEvents } from '@/lib/queries'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const classroomId = Number(searchParams.get('classroomId'))
    if (!classroomId) return NextResponse.json({ events: [] })
    const events = await getCalendarEvents(classroomId)
    return NextResponse.json({ events })
  } catch {
    return NextResponse.json({ error: 'Failed to load calendar events.' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const classroomId = Number(body.classroomId ?? 0)
    const title = String(body.title ?? '').trim()
    const date = String(body.date ?? '').trim()
    const time = String(body.time ?? '').trim()
    const eventType = String(body.eventType ?? 'Group Class').trim()
    const venue = String(body.venue ?? '').trim()
    const notes = String(body.notes ?? '').trim()

    if (!classroomId || !title || !date) {
      return NextResponse.json({ error: 'Class, title, and date are required.' }, { status: 400 })
    }

    const created = await prisma.calendarEvent.create({
      data: {
        title,
        date,
        time,
        eventType,
        venue,
        notes,
        classroomId,
      },
    })

    return NextResponse.json({ event: created }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create calendar event.' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = Number(searchParams.get('id'))
    if (!id) return NextResponse.json({ error: 'Event ID is required.' }, { status: 400 })
    await prisma.calendarEvent.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete calendar event.' }, { status: 500 })
  }
}
