# hackathon tuition management
	Hackathon Tuition Management System


database tables:
- students 
	- id (int, PK, not null)
	- name (text not null)
	- email
	- password (encrypted)
	- class (alphanumeric)
	- school (text)
	- personal phone number (text)
	- parents phone number (text, not null)
	- home address (text, not null)
- tutors
	- id (int, PK, not null)
	- name (text not null)
	- personal phone number (text)
	- home address (text, not null)
	- email
	- password (encrypted)
- recipts
	- id (int, not null)
	- upload date
	- fees month date
	- ref no (int, not null)
	- sender bank name (text, not null)
	- sender id (FK student.id, int, not null)
	- anything else
- attendance
	- id
	- date (not null)
	- attended (bool, not null)
	- student id (FK student.id, not null)
- tuition_booking
	- id
	- student_id (FK student.id, not null)
	- datetime
	- price
- materials
	- id
	- upload date
	- upload name
	- subject
- classes
	- id 
	- class code (alphanumeric, unique)
	- name
	- instructor
	- students
	- subject

Idea:
(secondary/highschool) teacher. who does part time tuition needs to keep track of her students' tuition fees, attendance, etc. She has two types of tuition, in groups and personal. Groups have a fixed date and class time unless there are some circumstances. Personal students need to book available slots according to the teacher’s free time.

Features:
tuition fees tracking 
admin/teacher user interface 
student user interface 
landing page
registration / sign in 
admin UI
Language (BM/ENG)
Announcement board
student dashboard stats
student attendance for last month/year
student payment for last month/year
attendance tracking 	
tuition fee tracking
Time slots for personal tuition
Date
Time
Name
Notes (prices)
Calendar - for upcoming holidays
Materials upload (an addition)
Students personal information
Name
Class
School
Phone numbers (personal,parents)
Home address


student UI
Language (BM/ENG)
Announcement board
Calendar (to see upcoming classes/ holidays)
Materials being uploaded.
Personal booking slots (request)
individual dashboard stats
attendance for the month
attendance for the year
tuition fee status for past year
menu
receipts tab
way to upload receipts 
Tasks:

Deadlines:


EXISTING MANUAL RECORD 
hackatonilmu.xlsx 

https://github.com/Ahmad171206/hackathon-tuition-management

---

## Local Database Setup (SQLite + Prisma)

This project uses **SQLite** with **Prisma ORM** so it runs locally without needing an external database server.

1. Copy `.env.example` to `.env` (if `.env` does not exist):
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Push the schema and seed demo data (`prisma/dev.db`):
   ```bash
   npm run db:setup
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### Demo Accounts
- **Teacher**: `farah.nadia@tutortrack.my` / `password123`
- **Student**: `aisyah.rahman@student.my` / `password123`

### Useful Database Commands
- `npm run db:push` — sync `prisma/schema.prisma` changes to SQLite
- `npm run db:seed` — seed initial students, attendance, fees, receipts, bookings, materials, announcements, and calendar events
- `npm run db:studio` — open Prisma Studio visual database browser

