import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getClassFeeRecords } from '@/lib/queries'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const classroomId = Number(searchParams.get('classroomId'))
    if (!classroomId) return NextResponse.json({ records: [] })
    const records = await getClassFeeRecords(classroomId)
    return NextResponse.json({ records })
  } catch {
    return NextResponse.json({ error: 'Failed to load fees.' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const code = String(body.id ?? '').trim()
    const status = String(body.status ?? 'Paid') as 'Paid' | 'Pending' | 'Overdue'
    const paymentDate = status === 'Paid' ? String(body.paymentDate ?? new Date().toISOString().slice(0, 10)) : null

    if (!code || !['Paid', 'Pending', 'Overdue'].includes(status)) {
      return NextResponse.json({ error: 'Invalid fee update request.' }, { status: 400 })
    }

    const updated = await prisma.feeRecord.update({
      where: { code },
      data: { status, paymentDate },
    })

    return NextResponse.json({
      record: {
        id: updated.code,
        status: updated.status,
        paymentDate: updated.paymentDate,
      },
    })
  } catch {
    return NextResponse.json({ error: 'Failed to update fee record.' }, { status: 500 })
  }
}
