import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

export async function saveUploadedFile(file: File, subfolder: 'receipts' | 'materials'): Promise<string> {
  if (file.size === 0) return ''
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('File must be 5 MB or smaller.')
  }
  const safeBase = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const filename = `${Date.now()}-${safeBase}`
  const dir = path.join(process.cwd(), 'public', 'uploads', subfolder)
  await mkdir(dir, { recursive: true })
  const buffer = Buffer.from(await file.arrayBuffer())
  await writeFile(path.join(dir, filename), buffer)
  return `/uploads/${subfolder}/${filename}`
}
