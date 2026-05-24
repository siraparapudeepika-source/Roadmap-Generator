import { useState, useEffect } from 'react';

import {
  BookOpen,
  PlayCircle,
  FileText,
  Code,
  HelpCircle,
  Clock,
  ChevronRight,
  ArrowRight
} from 'lucide-react';

import type {
  CourseWithModules,
  Prerequisite
} from '../types/database';

import api from '../services/api';

interface RoadmapViewProps {
  course: CourseWithModules;
  onRefresh: () => void;
}

interface LessonWithModule {

  id: string;

  module_id: string;

  module_title: string;

  module_index: number;

  title: string;

  description: string;

  lesson_type: string;

  duration_minutes: number;

  order_index: number;

  prerequisites: string[];
}

const lessonIcons = {

  video: PlayCircle,
  reading: FileText,
  exercise: Code,
  quiz: HelpCircle,

};

const lessonColors = {

  video:
    'bg-red-50 border-red-200 text-red-700',

  reading:
    'bg-blue-50 border-blue-200 text-blue-700',

  exercise:
    'bg-green-50 border-green-200 text-green-700',

  quiz:
    'bg-purple-50 border-purple-200 text-purple-700',

};

export function RoadmapView({
  course,
  onRefresh
}: RoadmapViewProps) {

  const [lessons, setLessons] =
    useState<LessonWithModule[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [selectedLesson, setSelectedLesson] =
    useState<LessonWithModule | null>(null);

  const [prerequisitesMap, setPrerequisitesMap] =
    useState<Map<string, string[]>>(new Map());

  useEffect(() => {

    async function fetchLessonsWithPrerequisites() {

      if (!course.modules.length) {

        setLessons([]);
        setLoading(false);

        return;
      }

      try {

        const allLessons: LessonWithModule[] = [];

        for (const module of course.modules) {

          for (const lesson of module.lessons) {

            allLessons.push({

              id: lesson.id,

              module_id: module.id,

              module_title: module.title,

              module_index: module.order_index,

              title: lesson.title,

              description: lesson.description,

              lesson_type: lesson.lesson_type,

              duration_minutes:
                lesson.duration_minutes,

              order_index:
                lesson.order_index,

              prerequisites: [],

            });
          }
        }

        if (allLessons.length > 0) {

          const lessonIds =
            allLessons.map((l) => l.id);

          const response =
            await api.post(
              '/prerequisites/by-lessons',
              {
                lessonIds
              }
            );

          const prereqs = response.data;

          const prereqMap =
            new Map<string, string[]>();

          prereqs.forEach(
            (p: Prerequisite) => {

              const existing =
                prereqMap.get(
                  p.lesson_id
                ) || [];

              prereqMap.set(
                p.lesson_id,
                [
                  ...existing,
                  p.prerequisite_lesson_id
                ]
              );
            }
          );

          allLessons.forEach((lesson) => {

            lesson.prerequisites =
              prereqMap.get(
                lesson.id
              ) || [];

          });

          setPrerequisitesMap(
            prereqMap
          );
        }

        setLessons(allLessons);

      } catch (error) {

        console.error(
          'Error fetching prerequisites:',
          error
        );

      } finally {

        setLoading(false);

      }
    }

    fetchLessonsWithPrerequisites();

  }, [course]);

  if (loading) {

    return (

      <div className="flex items-center justify-center h-64">

        <div
          className="
            animate-spin
            rounded-full
            h-8
            w-8
            border-b-2
            border-blue-600
          "
        ></div>

      </div>
    );
  }

  if (lessons.length === 0) {

    return (

      <div
        className="
          text-center
          py-12
          bg-white
          rounded-xl
          border
          border-gray-200
        "
      >

        <BookOpen
          className="
            w-12
            h-12
            text-gray-400
            mx-auto
            mb-3
          "
        />

        <p className="text-gray-600">

          No lessons added yet.
          Switch to List View
          to add modules and lessons.

        </p>

      </div>
    );
  }

  const groupedLessons =
    course.modules.map((module) => ({

      ...module,

      lessons:
        lessons.filter(
          (l) =>
            l.module_id === module.id
        ),

    }));

  return (

    <div className="space-y-8">

      {groupedLessons.map(
        (module, moduleIdx) => (

          <div
            key={module.id}
            className="relative"
          >

            {moduleIdx > 0 && (

              <div
                className="
                  absolute
                  -top-4
                  left-8
                  w-px
                  h-8
                  bg-gray-300
                "
              ></div>

            )}

            <div
              className="
                flex
                items-center
                gap-3
                mb-4
              "
            >

              <div
                className="
                  w-16
                  h-16
                  bg-gradient-to-br
                  from-blue-500
                  to-blue-600
                  rounded-xl
                  flex
                  items-center
                  justify-center
                  text-white
                  font-bold
                  text-xl
                  shadow-lg
                "
              >

                M{module.order_index + 1}

              </div>

              <div>

                <h3
                  className="
                    text-lg
                    font-semibold
                    text-gray-900
                  "
                >
                  {module.title}
                </h3>

                <p
                  className="
                    text-sm
                    text-gray-500
                  "
                >

                  {module.lessons.length}
                  lesson
                  {module.lessons.length !== 1
                    ? 's'
                    : ''}

                </p>

              </div>

            </div>

          </div>
        )
      )}

    </div>
  );
}