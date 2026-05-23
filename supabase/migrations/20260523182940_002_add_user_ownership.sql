/*
  # Add User Ownership to Courses

  1. Changes
    - Add `created_by` column to courses table
    - This allows tracking which user created each course
    - Update RLS policies to restrict write access to course owners

  2. Security
    - Users can only edit/delete their own courses
    - Modify existing RLS policies to include ownership checks
*/

-- Add created_by column to courses table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'courses' AND column_name = 'created_by'
  ) THEN
    ALTER TABLE courses ADD COLUMN created_by uuid REFERENCES auth.users(id);
  END IF;
END $$;

-- Drop existing policies that are too permissive
DROP POLICY IF EXISTS "Authenticated users can create courses" ON courses;
DROP POLICY IF EXISTS "Authenticated users can update courses" ON courses;
DROP POLICY IF EXISTS "Authenticated users can delete courses" ON courses;
DROP POLICY IF EXISTS "Authenticated users can create modules" ON modules;
DROP POLICY IF EXISTS "Authenticated users can update modules" ON modules;
DROP POLICY IF EXISTS "Authenticated users can delete modules" ON modules;
DROP POLICY IF EXISTS "Authenticated users can create lessons" ON lessons;
DROP POLICY IF EXISTS "Authenticated users can update lessons" ON lessons;
DROP POLICY IF EXISTS "Authenticated users can delete lessons" ON lessons;
DROP POLICY IF EXISTS "Authenticated users can create prerequisites" ON prerequisites;
DROP POLICY IF EXISTS "Authenticated users can delete prerequisites" ON prerequisites;

-- Create new restrictive policies for courses
CREATE POLICY "Authenticated users can create courses"
  ON courses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own courses"
  ON courses FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can delete own courses"
  ON courses FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- Create new restrictive policies for modules
CREATE POLICY "Authenticated users can create modules in own courses"
  ON modules FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = modules.course_id
      AND courses.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can update modules in own courses"
  ON modules FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = modules.course_id
      AND courses.created_by = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = modules.course_id
      AND courses.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can delete modules in own courses"
  ON modules FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = modules.course_id
      AND courses.created_by = auth.uid()
    )
  );

-- Create new restrictive policies for lessons
CREATE POLICY "Authenticated users can create lessons in own courses"
  ON lessons FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM modules
      JOIN courses ON courses.id = modules.course_id
      WHERE modules.id = lessons.module_id
      AND courses.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can update lessons in own courses"
  ON lessons FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM modules
      JOIN courses ON courses.id = modules.course_id
      WHERE modules.id = lessons.module_id
      AND courses.created_by = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM modules
      JOIN courses ON courses.id = modules.course_id
      WHERE modules.id = lessons.module_id
      AND courses.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can delete lessons in own courses"
  ON lessons FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM modules
      JOIN courses ON courses.id = modules.course_id
      WHERE modules.id = lessons.module_id
      AND courses.created_by = auth.uid()
    )
  );

-- Create new restrictive policies for prerequisites
CREATE POLICY "Authenticated users can create prerequisites in own courses"
  ON prerequisites FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM lessons l1
      JOIN modules m1 ON m1.id = l1.module_id
      JOIN courses c1 ON c1.id = m1.course_id
      WHERE l1.id = prerequisites.lesson_id
      AND c1.created_by = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM lessons l2
      JOIN modules m2 ON m2.id = l2.module_id
      JOIN courses c2 ON c2.id = m2.course_id
      WHERE l2.id = prerequisites.prerequisite_lesson_id
      AND c2.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can delete prerequisites in own courses"
  ON prerequisites FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lessons l1
      JOIN modules m1 ON m1.id = l1.module_id
      JOIN courses c1 ON c1.id = m1.course_id
      WHERE l1.id = prerequisites.lesson_id
      AND c1.created_by = auth.uid()
    )
  );

-- Create index for created_by column
CREATE INDEX IF NOT EXISTS idx_courses_created_by ON courses(created_by);