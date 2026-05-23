import { useState } from 'react';
import { ArrowLeft, CreditCard as Edit, Trash2, Plus, ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import type { CourseWithModules } from '../types/database';
import { ModuleForm } from './ModuleForm';
import { LessonForm } from './LessonForm';
import { RoadmapView } from './RoadmapView';

interface CourseDetailProps {
  course: CourseWithModules;
  loading: boolean;
  onBack: () => void;
  onEditCourse: () => void;
  onDeleteCourse: () => void;
  onRefresh: () => void;
}

export function CourseDetail({
  course,
  loading,
  onBack,
  onEditCourse,
  onDeleteCourse,
  onRefresh,
}: CourseDetailProps) {
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'list' | 'roadmap'>('roadmap');

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  };

  const handleAddLesson = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setShowLessonForm(true);
  };

  const difficultyColors = {
    beginner: 'bg-emerald-100 text-emerald-800',
    intermediate: 'bg-amber-100 text-amber-800',
    advanced: 'bg-rose-100 text-rose-800',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const totalDuration = course.modules.reduce(
    (acc, m) => acc + m.lessons.reduce((sum, l) => sum + l.duration_minutes, 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                    difficultyColors[course.difficulty]
                  }`}
                >
                  {course.difficulty}
                </span>
              </div>
              <p className="text-gray-600">{course.description || 'No description'}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onEditCourse}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Edit className="w-5 h-5 text-gray-600" />
              </button>
              <button
                onClick={onDeleteCourse}
                className="p-2 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-5 h-5 text-red-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Modules</p>
          <p className="text-2xl font-bold text-gray-900">{course.modules.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Lessons</p>
          <p className="text-2xl font-bold text-gray-900">{totalLessons}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Duration</p>
          <p className="text-2xl font-bold text-gray-900">{Math.round(totalDuration / 60)}h</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Category</p>
          <p className="text-2xl font-bold text-gray-900">{course.category}</p>
        </div>
      </div>

      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('roadmap')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              viewMode === 'roadmap'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Roadmap View
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              viewMode === 'list'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            List View
          </button>
        </div>
        <button
          onClick={() => setShowModuleForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Module
        </button>
      </div>

      {viewMode === 'roadmap' ? (
        <RoadmapView course={course} onRefresh={onRefresh} />
      ) : (
        <div className="space-y-4">
          {course.modules.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-4">No modules yet. Add your first module to start building the roadmap.</p>
              <button
                onClick={() => setShowModuleForm(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Module
              </button>
            </div>
          ) : (
            course.modules.map((module) => (
              <div
                key={module.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden"
              >
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
                  onClick={() => toggleModule(module.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-semibold">
                      {module.order_index + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{module.title}</h3>
                      <p className="text-sm text-gray-500">
                        {module.lessons.length} lesson{module.lessons.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddLesson(module.id);
                      }}
                      className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4 text-blue-600" />
                    </button>
                    {expandedModules.has(module.id) ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>

                {expandedModules.has(module.id) && (
                  <div className="border-t border-gray-200 p-4 space-y-2">
                    {module.lessons.length === 0 ? (
                      <p className="text-sm text-gray-500 text-center py-4">
                        No lessons yet. Click the + button to add one.
                      </p>
                    ) : (
                      module.lessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-gray-200 rounded flex items-center justify-center text-xs font-medium">
                              {lesson.order_index + 1}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{lesson.title}</p>
                              <p className="text-xs text-gray-500">
                                {lesson.lesson_type} - {lesson.duration_minutes} min
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {showModuleForm && (
        <ModuleForm
          courseId={course.id}
          orderIndex={course.modules.length}
          onSave={async () => {
            setShowModuleForm(false);
            onRefresh();
          }}
          onCancel={() => setShowModuleForm(false)}
        />
      )}

      {showLessonForm && selectedModuleId && (
        <LessonForm
          moduleId={selectedModuleId}
          orderIndex={
            course.modules.find((m) => m.id === selectedModuleId)?.lessons.length || 0
          }
          onSave={async () => {
            setShowLessonForm(false);
            setSelectedModuleId(null);
            onRefresh();
          }}
          onCancel={() => {
            setShowLessonForm(false);
            setSelectedModuleId(null);
          }}
        />
      )}
    </div>
  );
}
