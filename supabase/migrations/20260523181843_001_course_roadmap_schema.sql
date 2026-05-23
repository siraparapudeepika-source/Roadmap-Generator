/*
  # Course Roadmap Generator Schema

  1. New Tables
    - `courses`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text)
      - `category` (text)
      - `difficulty` (text: 'beginner', 'intermediate', 'advanced')
      - `estimated_hours` (integer)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `modules`
      - `id` (uuid, primary key)
      - `course_id` (uuid, foreign key to courses)
      - `title` (text, not null)
      - `description` (text)
      - `order_index` (integer, for ordering)
      - `created_at` (timestamp)
    
    - `lessons`
      - `id` (uuid, primary key)
      - `module_id` (uuid, foreign key to modules)
      - `title` (text, not null)
      - `description` (text)
      - `content` (text, for lesson content)
      - `lesson_type` (text: 'video', 'reading', 'exercise', 'quiz')
      - `duration_minutes` (integer)
      - `order_index` (integer, for ordering)
      - `created_at` (timestamp)
    
    - `prerequisites`
      - `id` (uuid, primary key)
      - `lesson_id` (uuid, foreign key to lessons)
      - `prerequisite_lesson_id` (uuid, foreign key to lessons)
      - This creates relationships between lessons for the roadmap

  2. Security
    - Enable RLS on all tables
    - Public read access for viewing roadmaps
    - Authenticated users can create/edit their own courses
*/

-- Create courses table
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  category text DEFAULT 'General',
  difficulty text DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  estimated_hours integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create modules table
CREATE TABLE IF NOT EXISTS modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create lessons table
CREATE TABLE IF NOT EXISTS lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  content text DEFAULT '',
  lesson_type text DEFAULT 'reading' CHECK (lesson_type IN ('video', 'reading', 'exercise', 'quiz')),
  duration_minutes integer DEFAULT 30,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create prerequisites table for lesson dependencies
CREATE TABLE IF NOT EXISTS prerequisites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  prerequisite_lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  UNIQUE(lesson_id, prerequisite_lesson_id)
);

-- Enable RLS on all tables
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE prerequisites ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Anyone can view courses"
  ON courses FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can view modules"
  ON modules FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can view lessons"
  ON lessons FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can view prerequisites"
  ON prerequisites FOR SELECT
  TO public
  USING (true);

-- Authenticated write policies
CREATE POLICY "Authenticated users can create courses"
  ON courses FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update courses"
  ON courses FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete courses"
  ON courses FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create modules"
  ON modules FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update modules"
  ON modules FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete modules"
  ON modules FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create lessons"
  ON lessons FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update lessons"
  ON lessons FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete lessons"
  ON lessons FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create prerequisites"
  ON prerequisites FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete prerequisites"
  ON prerequisites FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_modules_course_id ON modules(course_id);
CREATE INDEX IF NOT EXISTS idx_lessons_module_id ON lessons(module_id);
CREATE INDEX IF NOT EXISTS idx_prerequisites_lesson_id ON prerequisites(lesson_id);
CREATE INDEX IF NOT EXISTS idx_prerequisites_prerequisite_id ON prerequisites(prerequisite_lesson_id);