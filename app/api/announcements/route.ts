import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAnnouncements } from '@/lib/queries'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const classroomId = Number(searchParams.get('classroomId'))
    if (!classroomId) return NextResponse.json({ announcements: [] })
    const announcements = await getAnnouncements(classroomId)
    return NextResponse.json({ announcements })
  } catch {
    return NextResponse.json({ error: 'Failed to load announcements.' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const classroomId = Number(body.classroomId ?? 0)
    const title = String(body.title ?? '').trim()
    const content = String(body.content ?? '').trim()
    const audience = String(body.audience ?? 'All').trim()
    const pinned = Boolean(body.pinned)

    if (!classroomId || !title || !content) {
      return NextResponse.json({ error: 'Class, title, and message are required.' }, { status: 400 })
    }

    const created = await prisma.announcement.create({
      data: {
        title,
        content,
        audience,
        pinned,
        createdAt: new Date().toISOString().slice(0, 10),
        classroomId,
      },
    })

    return NextResponse.json({ announcement: created }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to post announcement.' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = Number(searchParams.get('id'))
    if (!id) return NextResponse.json({ error: 'Announcement ID is required.' }, { status: 400 })
    await prisma.announcement.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete announcement.' }, { status: 500 })
  }
}
