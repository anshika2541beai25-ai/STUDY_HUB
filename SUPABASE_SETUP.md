# StudySphere – Supabase Database Setup Guide (Member 4)

Follow these steps to connect **StudySphere** to a live Supabase PostgreSQL database with Authentication, Row Level Security (RLS), File Storage, and Realtime Synchronization.

---

## Step 1: Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and sign in.
2. Click **New Project**, choose an organization, name it `StudySphere`, set a database password, and select a nearby region.

## Step 2: Run the Database Schema & RLS Script
1. Open **SQL Editor** in the left sidebar of your Supabase Dashboard.
2. Click **New Query**.
3. Copy the entire contents of `supabase/schema.sql` and paste it into the editor.
4. Click **Run** to create all 22 tables, foreign keys, `verify_student_id` & `link_parent_to_student` RPCs, storage bucket `assignments`, Realtime publications, and RLS policies.

## Step 3: Configure Environment Variables
1. In your Supabase Dashboard, go to **Project Settings → API**.
2. Copy your **Project URL** and **anon public key** (never copy or expose the `service_role` key in the frontend!).
3. In the project root (`fee_final/`), copy `.env.example` to `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here
   ```
4. Restart `npm run dev` so Vite loads the new environment variables.

## Step 4: Configure Authentication Settings
1. In Supabase Dashboard → **Authentication → Providers → Email**, make sure **Email** is enabled.
2. (Recommended for college demos) Disable **Confirm email** under **Email** provider settings if you want students, mentors, and parents to sign in immediately after signing up without clicking an email link.
3. Under **Authentication → URL Configuration**, add `http://localhost:5173` as Site URL and `http://localhost:5173/reset-password` to Redirect URLs.

## Step 5: Verify Role-Based Data Flow
1. Register a **Student** with a unique Student ID (e.g. `STU3001`), Department, and Semester.
2. Register a **Mentor** account (or assign students to the mentor in `students.advisor_mentor_id`).
3. Register a **Parent** account using `STU3001` in **"Child's Student ID"**.
4. Log in as the **Mentor** to post assignments, update marks, mark attendance, publish timetables, and send announcements.
5. Log in as the **Student** and **Parent** to see live database-backed records and real-time updates!
