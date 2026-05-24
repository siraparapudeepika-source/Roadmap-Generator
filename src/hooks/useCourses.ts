import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import type {
  Course,
  CourseWithModules,
  Module,
  Lesson,
  Prerequisite
} from '../types/database';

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

      const response = await api.get('/courses');

      setCourses(response.data || []);

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to fetch courses'
      );

    } finally {

      setLoading(false);

    }

  }, [user]);

  useEffect(() => {

    fetchCourses();

  }, [fetchCourses]);

  return {
    courses,
    loading,
    error,
    refetch: fetchCourses
  };
}

export function useCourse(courseId: string | null) {

  const [course, setCourse] =
    useState<CourseWithModules | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const fetchCourse = useCallback(async () => {

    if (!courseId) return;

    try {

      setLoading(true);

      const response = await api.get(
        `/courses/${courseId}`
      );

      setCourse(response.data);

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to fetch course'
      );

    } finally {

      setLoading(false);

    }

  }, [courseId]);

  useEffect(() => {

    fetchCourse();

  }, [fetchCourse]);

  return {
    course,
    loading,
    error,
    refetch: fetchCourse
  };
}

export function useCourseMutations() {

  const { user } = useAuth();

  const createCourse = async (
    course: Omit<
      Course,
      'id' |
      'created_at' |
      'updated_at' |
      'created_by'
    >
  ) => {

    if (!user) {
      throw new Error(
        'User must be authenticated'
      );
    }

    const response = await api.post(
      '/courses',
      course
    );

    return response.data;
  };

  const updateCourse = async (
    id: string,
    updates: Partial<Course>
  ) => {

    const response = await api.put(
      `/courses/${id}`,
      updates
    );

    return response.data;
  };

  const deleteCourse = async (id: string) => {

    await api.delete(`/courses/${id}`);

  };

  const createModule = async (
    module: Omit<Module, 'id' | 'created_at'>
  ) => {

    const response = await api.post(
      '/modules',
      module
    );

    return response.data;
  };

  const updateModule = async (
    id: string,
    updates: Partial<Module>
  ) => {

    const response = await api.put(
      `/modules/${id}`,
      updates
    );

    return response.data;
  };

  const deleteModule = async (id: string) => {

    await api.delete(`/modules/${id}`);

  };

  const createLesson = async (
    lesson: Omit<Lesson, 'id' | 'created_at'>
  ) => {

    const response = await api.post(
      '/lessons',
      lesson
    );

    return response.data;
  };

  const updateLesson = async (
    id: string,
    updates: Partial<Lesson>
  ) => {

    const response = await api.put(
      `/lessons/${id}`,
      updates
    );

    return response.data;
  };

  const deleteLesson = async (id: string) => {

    await api.delete(`/lessons/${id}`);

  };

  const createPrerequisite = async (
    prerequisite: Omit<Prerequisite, 'id'>
  ) => {

    const response = await api.post(
      '/prerequisites',
      prerequisite
    );

    return response.data;
  };

  const deletePrerequisite = async (id: string) => {

    await api.delete(
      `/prerequisites/${id}`
    );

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