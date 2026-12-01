import { getActiveStudentProfile, getActiveTeacherUser, getStudentEnrolledClasses, getTeacherClasses } from './queries'

export async function resolveTeacherClassContext(classIdParam?: string) {
  const teacher = await getActiveTeacherUser()
  if (!teacher) return { teacher: null, classes: [], activeClass: null }
  const classes = await getTeacherClasses(teacher.id)
  const requestedId = classIdParam ? Number(classIdParam) : null
  const activeClass = (requestedId ? classes.find((c) => c.id === requestedId) : null) ?? classes[0] ?? null
  return { teacher, classes, activeClass }
}

export async function resolveStudentClassContext(classIdParam?: string) {
  const student = await getActiveStudentProfile()
  if (!student || !student.dbId) return { student: null, classes: [], activeClass: null }
  const classes = await getStudentEnrolledClasses(student.dbId)
  const requestedId = classIdParam ? Number(classIdParam) : null
  const activeClass = (requestedId ? classes.find((c) => c.id === requestedId) : null) ?? classes[0] ?? null
  return { student, classes, activeClass }
}
