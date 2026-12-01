import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Clearing existing TutorTrack database records...')

  await prisma.$transaction([
    prisma.receipt.deleteMany(),
    prisma.tuitionBooking.deleteMany(),
    prisma.attendance.deleteMany(),
    prisma.feeRecord.deleteMany(),
    prisma.material.deleteMany(),
    prisma.announcement.deleteMany(),
    prisma.calendarEvent.deleteMany(),
    prisma.enrollment.deleteMany(),
    prisma.classroom.deleteMany(),
    prisma.student.deleteMany(),
    prisma.user.deleteMany(),
  ])

  console.log('Database cleared. Zero students, teachers, and classes present.')
}

main()
  .catch((err) => {
    console.error('Reset failed:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
