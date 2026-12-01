import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { setSessionCookie, verifyPassword } from '@/lib/auth'
import { parseRole } from '@/lib/role'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const email = String(body.email ?? '').trim().toLowerCase()
    const password = String(body.password ?? '')
    const role = parseRole(body.role)
    const remember = body.remember !== false

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { student: { select: { id: true } } },
    })

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
    }

    if (user.role !== role) {
      return NextResponse.json(
        { error: `This email is registered as a ${user.role} account. Please switch the account toggle.` },
        { status: 403 },
      )
    }

    await setSessionCookie(
      {
        userId: user.id,
        role: parseRole(user.role),
        name: user.name,
        email: user.email,
        studentId: user.student?.id ?? null,
      },
      remember,
    )

    return NextResponse.json({
      ok: true,
      role: user.role,
      redirectTo: user.role === 'teacher' ? '/teacher' : '/student',
    })
  } catch {
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 500 })
  }
}
