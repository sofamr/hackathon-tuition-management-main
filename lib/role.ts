export type Role = 'teacher' | 'student'

export function parseRole(value?: string): Role {
  return value === 'student' ? 'student' : 'teacher'
}
