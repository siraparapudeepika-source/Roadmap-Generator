import { useState, useEffect } from 'react';
import { BookOpen, PlayCircle, FileText, Code, HelpCircle, Clock, ChevronRight, ArrowRight } from 'lucide-react';
import type { CourseWithModules, Prerequisite } from '../types/database';
import { supabase } from '../lib/supabase';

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
  video: 'bg-red-50 border-red-200 text-red-700',
  reading: 'bg-blue-50 border-blue-200 text-blue-700',
  exercise: 'bg-green-50 border-green-200 text-green-700',
  quiz: 'bg-purple-50 border-purple-200 text-purple-700',
};

export function RoadmapView({ course, onRefresh }: RoadmapViewProps) {
  const [lessons, setLessons] = useState<LessonWithModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<LessonWithModule | null>(null);
  const [prerequisitesMap, setPrerequisitesMap] = useState<Map<string, string[]>>(new Map());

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
              duration_minutes: lesson.duration_minutes,
              order_index: lesson.order_index,
              prerequisites: [],
            });
          }
        }

        if (allLessons.length > 0) {
          const lessonIds = allLessons.map((l) => l.id);
          const { data: prereqs, error: prereqsError } = await supabase
            .from('prerequisites')
            .select('*')
            .in('lesson_id', lessonIds);

          if (!prereqsError && prereqs) {
            const prereqMap = new Map<string, string[]>();
            prereqs.forEach((p: Prerequisite) => {
              const existing = prereqMap.get(p.lesson_id) || [];
              prereqMap.set(p.lesson_id, [...existing, p.prerequisite_lesson_id]);
            });

            allLessons.forEach((lesson) => {
              lesson.prerequisites = prereqMap.get(lesson.id) || [];
            });

            setPrerequisitesMap(prereqMap);
          }
        }

        setLessons(allLessons);
      } catch (error) {
        console.error('Error fetching prerequisites:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchLessonsWithPrerequisites();
  }, [course]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (lessons.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
        <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-600">No lessons added yet. Switch to List View to add modules and lessons.</p>
      </div>
    );
  }

  const groupedLessons = course.modules.map((module) => ({
    ...module,
    lessons: lessons.filter((l) => l.module_id === module.id),
  }));

  return (
    <div className="space-y-8">
      {groupedLessons.map((module, moduleIdx) => (
        <div key={module.id} className="relative">
          {moduleIdx > 0 && (
            <div className="absolute -top-4 left-8 w-px h-8 bg-gray-300"></div>
          )}

          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
              M{module.order_index + 1}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{module.title}</h3>
              <p className="text-sm text-gray-500">
                {module.lessons.length} lesson{module.lessons.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <div className="ml-20 relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>

            <div className="space-y-3">
              {module.lessons.map((lesson, lessonIdx) => {
                const Icon = lessonIcons[lesson.lesson_type as keyof typeof lessonIcons] || FileText;
                const hasPrerequisites = lesson.prerequisites.length > 0;

                return (
                  <div key={lesson.id} className="relative pl-4">
                    <div
                      className={`absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 ${
                        hasPrerequisites ? 'bg-amber-400 border-amber-500' : 'bg-gray-300 border-gray-400'
                      }`}
                    ></div>

                    <button
                      onClick={() => setSelectedLesson(lesson)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                        selectedLesson?.id === lesson.id
                          ? 'border-blue-500 bg-blue-50'
                          : lessonColors[lesson.lesson_type as keyof typeof lessonColors]
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-white border border-current flex items-center justify-center">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium px-2 py-0.5 bg-white rounded border border-current">
                                L{lesson.order_index + 1}
                              </span>
                              <h4 className="font-semibold">{lesson.title}</h4>
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-xs opacity-75">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {lesson.duration_minutes} min
                              </span>
                              <span className="capitalize">{lesson.lesson_type}</span>
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 opacity-50" />
                      </div>

                      {hasPrerequisites && (
                        <div className="mt-3 pt-3 border-t border-current border-opacity-20 flex items-center gap-2 text-xs opacity-75">
                          <ArrowRight className="w-3 h-3" />
                          <span>
                            Prerequisites: {lesson.prerequisites.length} lesson
                            {lesson.prerequisites.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}

      {selectedLesson && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
            <div className="p-6 border-b">
              <h3 className="text-xl font-semibold text-gray-900">{selectedLesson.title}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {selectedLesson.module_title} - Lesson {selectedLesson.order_index + 1}
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <span
                  className={`px-3 py-1 text-sm font-medium rounded-full border ${
                    lessonColors[selectedLesson.lesson_type as keyof typeof lessonColors]
                  }`}
                >
                  {selectedLesson.lesson_type}
                </span>
                <span className="text-sm text-gray-600 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {selectedLesson.duration_minutes} minutes
                </span>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Description</h4>
                <p className="text-gray-600">
                  {selectedLesson.description || 'No description provided'}
                </p>
              </div>

              {selectedLesson.prerequisites.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Prerequisites</h4>
                  <div className="space-y-2">
                    {selectedLesson.prerequisites.map((prereqId) => {
                      const prereq = lessons.find((l) => l.id === prereqId);
                      return prereq ? (
                        <div key={prereqId} className="flex items-center gap-2 text-sm text-gray-600">
                          <ArrowRight className="w-3 h-3" />
                          <span>{prereq.title}</span>
                          <span className="text-xs text-gray-400">({prereq.module_title})</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 border-t bg-gray-50 rounded-b-xl">
              <button
                onClick={() => setSelectedLesson(null)}
                className="w-full py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
