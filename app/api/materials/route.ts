import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getMaterials } from '@/lib/queries'
import { saveUploadedFile } from '@/lib/uploads'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const classroomId = Number(searchParams.get('classroomId'))
    if (!classroomId) return NextResponse.json({ materials: [] })
    const materials = await getMaterials(classroomId)
    return NextResponse.json({ materials })
  } catch {
    return NextResponse.json({ error: 'Failed to load materials.' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') ?? ''
    let classroomId = 0
    let uploadName = ''
    let subject = ''
    let formLevel = 'All Forms'
    let description = ''
    let fileUrl = ''

    if (contentType.includes('multipart/form-data')) {
      const fd = await req.formData()
      classroomId = Number(fd.get('classroomId') ?? 0)
      uploadName = String(fd.get('uploadName') ?? '').trim()
      subject = String(fd.get('subject') ?? '').trim()
      formLevel = String(fd.get('formLevel') ?? 'All Forms').trim()
      description = String(fd.get('description') ?? '').trim()
      fileUrl = String(fd.get('fileUrl') ?? '').trim()
      const file = fd.get('file')
      if (file instanceof File && file.size > 0) {
        fileUrl = await saveUploadedFile(file, 'materials')
      }
    } else {
      const body = await req.json()
      classroomId = Number(body.classroomId ?? 0)
      uploadName = String(body.uploadName ?? '').trim()
      subject = String(body.subject ?? '').trim()
      formLevel = String(body.formLevel ?? 'All Forms').trim()
      description = String(body.description ?? '').trim()
      fileUrl = String(body.fileUrl ?? '').trim()
    }

    if (!classroomId || !uploadName || !subject) {
      return NextResponse.json({ error: 'Class, material title, and subject are required.' }, { status: 400 })
    }

    const created = await prisma.material.create({
      data: {
        uploadDate: new Date().toISOString().slice(0, 10),
        uploadName,
        subject,
        formLevel,
        description,
        fileUrl,
        classroomId,
      },
    })

    return NextResponse.json({ material: created }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to upload material.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = Number(searchParams.get('id'))
    if (!id) return NextResponse.json({ error: 'Material ID is required.' }, { status: 400 })
    await prisma.material.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete material.' }, { status: 500 })
  }
}
