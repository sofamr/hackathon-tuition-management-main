export type Lang = 'en' | 'bm'

export const LANG_COOKIE = 'tutortrack_lang'

export const translations = {
  en: {
    teacherWorkspace: 'Instructor workspace',
    studentPortal: 'Student portal',
    myClasses: 'My Classes',
    dashboard: 'My Classes',
    myDashboard: 'My Classes',
    classDashboard: 'Class Dashboard',
    students: 'Students',
    attendance: 'Attendance',
    fees: 'Tuition Fees',
    receipts: 'Receipts',
    bookings: 'Personal Slots',
    materials: 'Materials',
    calendar: 'Calendar',
    announcements: 'Announcements',
    logOut: 'Log out',
    searchPlaceholder: 'Search classes, students, fees...',
    languageLabel: 'Language',
  },
  bm: {
    teacherWorkspace: 'Ruang Pengajar',
    studentPortal: 'Portal Pelajar',
    myClasses: 'Kelas Saya',
    dashboard: 'Kelas Saya',
    myDashboard: 'Kelas Saya',
    classDashboard: 'Papan Kelas',
    students: 'Pelajar',
    attendance: 'Kehadiran',
    fees: 'Yuran Tuisyen',
    receipts: 'Resit Bayaran',
    bookings: 'Slot Peribadi',
    materials: 'Bahan Nota',
    calendar: 'Kalendar',
    announcements: 'Pengumuman',
    logOut: 'Log keluar',
    searchPlaceholder: 'Cari kelas, pelajar, yuran...',
    languageLabel: 'Bahasa',
  },
} as const
