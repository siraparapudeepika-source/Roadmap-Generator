import { useState } from 'react';
import { X } from 'lucide-react';
import type { Lesson, LessonType } from '../types/database';
import { useCourseMutations } from '../hooks/useCourses';

interface LessonFormProps {
  moduleId: string;
  lesson?: Lesson | null;
  orderIndex: number;
  onSave: () => void;
  onCancel: () => void;
}

const lessonTypeColors = {
  video: 'bg-red-100 text-red-800 border-red-200',
  reading: 'bg-blue-100 text-blue-800 border-blue-200',
  exercise: 'bg-green-100 text-green-800 border-green-200',
  quiz: 'bg-purple-100 text-purple-800 border-purple-200',
};

export function LessonForm({ moduleId, lesson, orderIndex, onSave, onCancel }: LessonFormProps) {
  const [title, setTitle] = useState(lesson?.title || '');
  const [description, setDescription] = useState(lesson?.description || '');
  const [content, setContent] = useState(lesson?.content || '');
  const [lessonType, setLessonType] = useState<LessonType>(lesson?.lesson_type || 'reading');
  const [duration, setDuration] = useState(lesson?.duration_minutes || 30);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { createLesson, updateLesson } = useCourseMutations();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (lesson) {
        await updateLesson(lesson.id, {
          title,
          description,
          content,
          lesson_type: lessonType,
          duration_minutes: duration,
        });
      } else {
        await createLesson({
          module_id: moduleId,
          title,
          description,
          content,
          lesson_type: lessonType,
          duration_minutes: duration,
          order_index: orderIndex,
        });
      }
      onSave();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save lesson');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            {lesson ? 'Edit Lesson' : 'Add Lesson'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lesson Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., Getting Started with HTML"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Brief description of what students will learn"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lesson Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['video', 'reading', 'exercise', 'quiz'] as LessonType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setLessonType(type)}
                    className={`py-2 px-3 rounded-lg border text-sm font-medium capitalize transition-colors ${
                      lessonType === type
                        ? lessonTypeColors[type]
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              placeholder="Lesson content (supports markdown)..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : lesson ? 'Save Changes' : 'Add Lesson'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
