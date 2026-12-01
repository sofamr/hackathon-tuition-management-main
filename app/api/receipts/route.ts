import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getActiveStudentProfile, getReceipts } from '@/lib/queries'
import { saveUploadedFile } from '@/lib/uploads'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const classroomId = searchParams.get('classroomId') ? Number(searchParams.get('classroomId')) : undefined
    const studentDbId = searchParams.get('studentDbId') ? Number(searchParams.get('studentDbId')) : undefined
    const receipts = await getReceipts({ classroomId, studentDbId })
    return NextResponse.json({ receipts })
  } catch {
    return NextResponse.json({ error: 'Failed to load receipts.' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') ?? ''
    let classroomId = 0
    let feesMonthDate = ''
    let refNo = ''
    let senderBankName = ''
    let amount = 0
    let notes = ''
    let studentCode = ''
    let fileUrl: string | null = null

    if (contentType.includes('multipart/form-data')) {
      const fd = await req.formData()
      classroomId = Number(fd.get('classroomId') ?? 0)
      feesMonthDate = String(fd.get('feesMonthDate') ?? '').trim()
      refNo = String(fd.get('refNo') ?? '').trim()
      senderBankName = String(fd.get('senderBankName') ?? '').trim()
      amount = Number(fd.get('amount') ?? 0)
      notes = String(fd.get('notes') ?? '').trim()
      studentCode = String(fd.get('studentCode') ?? '').trim()
      const file = fd.get('file')
      if (file instanceof File && file.size > 0) {
        fileUrl = await saveUploadedFile(file, 'receipts')
      }
    } else {
      const body = await req.json()
      classroomId = Number(body.classroomId ?? 0)
      feesMonthDate = String(body.feesMonthDate ?? '').trim()
      refNo = String(body.refNo ?? '').trim()
      senderBankName = String(body.senderBankName ?? '').trim()
      amount = Number(body.amount ?? 0)
      notes = String(body.notes ?? '').trim()
      studentCode = String(body.studentCode ?? '').trim()
    }

    if (!classroomId || !feesMonthDate || !refNo || !senderBankName) {
      return NextResponse.json(
        { error: 'Class, fees month, reference number, and sender bank name are required.' },
        { status: 400 },
      )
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

    const matchingFee = await prisma.feeRecord.findFirst({
      where: { studentId: student.id, classroomId, month: feesMonthDate },
    })

    const created = await prisma.receipt.create({
      data: {
        uploadDate: new Date().toISOString().slice(0, 10),
        feesMonthDate,
        refNo,
        senderBankName,
        amount: Number.isNaN(amount) || amount <= 0 ? student.monthlyFee : Math.round(amount),
        notes,
        fileUrl,
        status: 'Pending',
        studentId: student.id,
        classroomId,
        feeRecordId: matchingFee?.id ?? null,
      },
      include: { student: { select: { code: true, name: true } } },
    })

    return NextResponse.json(
      {
        receipt: {
          ...created,
          studentCode: created.student.code,
          studentName: created.student.name,
        },
      },
      { status: 201 },
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to upload receipt.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const id = Number(body.id)
    const status = String(body.status ?? '') as 'Pending' | 'Verified' | 'Rejected'

    if (!id || !['Pending', 'Verified', 'Rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid receipt update.' }, { status: 400 })
    }

    const updated = await prisma.$transaction(async (tx) => {
      const receipt = await tx.receipt.update({
        where: { id },
        data: { status },
      })

      if (status === 'Verified' && receipt.feeRecordId) {
        await tx.feeRecord.update({
          where: { id: receipt.feeRecordId },
          data: { status: 'Paid', paymentDate: receipt.uploadDate },
        })
      }

      return receipt
    })

    return NextResponse.json({ receipt: updated })
  } catch {
    return NextResponse.json({ error: 'Failed to update receipt status.' }, { status: 500 })
  }
}
