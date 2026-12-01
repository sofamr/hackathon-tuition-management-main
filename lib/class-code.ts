import { randomBytes } from 'node:crypto'
import { prisma } from './prisma'

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

export function randomClassCode(length = 6): string {
  const bytes = randomBytes(length)
  let out = ''
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length]
  }
  return out
}

export async function generateUniqueClassCode(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = randomClassCode(6)
    const existing = await prisma.classroom.findUnique({ where: { code }, select: { id: true } })
    if (!existing) return code
  }
  return randomClassCode(8)
}
