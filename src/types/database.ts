export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type LessonType = 'video' | 'reading' | 'exercise' | 'quiz';

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  estimated_hours: number;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string;
  order_index: number;
  created_at: string;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  description: string;
  content: string;
  lesson_type: LessonType;
  duration_minutes: number;
  order_index: number;
  created_at: string;
}

export interface Prerequisite {
  id: string;
  lesson_id: string;
  prerequisite_lesson_id: string;
}

export interface CourseWithModules extends Course {
  modules: ModuleWithLessons[];
}

export interface ModuleWithLessons extends Module {
  lessons: Lesson[];
}

export interface LessonWithPrerequisites extends Lesson {
  prerequisites: Prerequisite[];
}
