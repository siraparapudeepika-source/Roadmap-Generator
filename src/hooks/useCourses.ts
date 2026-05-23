import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Course, CourseWithModules, Module, Lesson, Prerequisite } from '../types/database';
import { useAuth } from '../contexts/AuthContext';

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchCourses = useCallback(async () => {
    if (!user) {
      setCourses([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('courses')
        .select('*')
        .eq('created_by', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setCourses(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  return { courses, loading, error, refetch: fetchCourses };
}

export function useCourse(courseId: string | null) {
  const [course, setCourse] = useState<CourseWithModules | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourse = useCallback(async () => {
    if (!courseId) return;

    try {
      setLoading(true);

      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .maybeSingle();

      if (courseError) throw courseError;
      if (!courseData) {
        setCourse(null);
        return;
      }

      const { data: modulesData, error: modulesError } = await supabase
        .from('modules')
        .select('*')
        .eq('course_id', courseId)
        .order('order_index', { ascending: true });

      if (modulesError) throw modulesError;

      const modulesWithLessons: Module[] = modulesData || [];

      const modulesWithLessonsData = await Promise.all(
        modulesWithLessons.map(async (module) => {
          const { data: lessonsData, error: lessonsError } = await supabase
            .from('lessons')
            .select('*')
            .eq('module_id', module.id)
            .order('order_index', { ascending: true });

          if (lessonsError) throw lessonsError;

          return {
            ...module,
            lessons: lessonsData || [],
          };
        })
      );

      setCourse({
        ...courseData,
        modules: modulesWithLessonsData,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch course');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  return { course, loading, error, refetch: fetchCourse };
}

export function useCourseMutations() {
  const { user } = useAuth();

  const createCourse = async (course: Omit<Course, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => {
    if (!user) throw new Error('User must be authenticated to create courses');

    const { data, error } = await supabase
      .from('courses')
      .insert({ ...course, created_by: user.id })
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  };

  const updateCourse = async (id: string, updates: Partial<Course>) => {
    const { data, error } = await supabase
      .from('courses')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  };

  const deleteCourse = async (id: string) => {
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) throw error;
  };

  const createModule = async (module: Omit<Module, 'id' | 'created_at'>) => {
    const { data, error } = await supabase
      .from('modules')
      .insert(module)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  };

  const updateModule = async (id: string, updates: Partial<Module>) => {
    const { data, error } = await supabase
      .from('modules')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  };

  const deleteModule = async (id: string) => {
    const { error } = await supabase.from('modules').delete().eq('id', id);
    if (error) throw error;
  };

  const createLesson = async (lesson: Omit<Lesson, 'id' | 'created_at'>) => {
    const { data, error } = await supabase
      .from('lessons')
      .insert(lesson)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  };

  const updateLesson = async (id: string, updates: Partial<Lesson>) => {
    const { data, error } = await supabase
      .from('lessons')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  };

  const deleteLesson = async (id: string) => {
    const { error } = await supabase.from('lessons').delete().eq('id', id);
    if (error) throw error;
  };

  const createPrerequisite = async (prerequisite: Omit<Prerequisite, 'id'>) => {
    const { data, error } = await supabase
      .from('prerequisites')
      .insert(prerequisite)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  };

  const deletePrerequisite = async (id: string) => {
    const { error } = await supabase.from('prerequisites').delete().eq('id', id);
    if (error) throw error;
  };

  return {
    createCourse,
    updateCourse,
    deleteCourse,
    createModule,
    updateModule,
    deleteModule,
    createLesson,
    updateLesson,
    deleteLesson,
    createPrerequisite,
    deletePrerequisite,
  };
}
