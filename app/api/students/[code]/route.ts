import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { mapStudent } from '@/lib/queries'

export async function PATCH(req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params
    const body = await req.json()
    const existing = await prisma.student.findUnique({ where: { code } })
    if (!existing) {
      return NextResponse.json({ error: 'Student not found.' }, { status: 404 })
    }

    const classroomId = body.classroomId ? Number(body.classroomId) : null
    if (classroomId && typeof body.active === 'boolean') {
      await prisma.enrollment.updateMany({
        where: { classroomId, studentId: existing.id },
        data: { active: body.active },
      })
      return NextResponse.json({ student: { ...mapStudent(existing), active: body.active } })
    }

    const data: Record<string, unknown> = {}
    if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim()
    if (typeof body.form === 'string' && body.form.trim()) data.classForm = body.form.trim()
    if (typeof body.school === 'string' && body.school.trim()) data.school = body.school.trim()
    if (typeof body.personalPhone === 'string') data.personalPhone = body.personalPhone.trim()
    if (typeof body.parentName === 'string' && body.parentName.trim()) data.parentName = body.parentName.trim()
    if (typeof body.parentPhone === 'string' && body.parentPhone.trim()) data.parentPhone = body.parentPhone.trim()
    if (typeof body.homeAddress === 'string') data.homeAddress = body.homeAddress.trim()
    if (typeof body.monthlyFee === 'number' && !Number.isNaN(body.monthlyFee)) {
      data.monthlyFee = Math.max(0, Math.round(body.monthlyFee))
    }
    if (typeof body.active === 'boolean') data.active = body.active

    const updated = await prisma.student.update({ where: { code }, data })
    return NextResponse.json({ student: mapStudent(updated) })
  } catch {
    return NextResponse.json({ error: 'Failed to update student.' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params
    const { searchParams } = new URL(req.url)
    const classroomId = searchParams.get('classroomId')
    const student = await prisma.student.findUnique({ where: { code } })
    if (!student) return NextResponse.json({ error: 'Student not found.' }, { status: 404 })

    if (classroomId) {
      await prisma.enrollment.deleteMany({
        where: { classroomId: Number(classroomId), studentId: student.id },
      })
      return NextResponse.json({ ok: true })
    }

    await prisma.student.delete({ where: { code } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete student.' }, { status: 500 })
  }
}
