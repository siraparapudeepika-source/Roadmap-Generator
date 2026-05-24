import { useState } from 'react';
import { Sparkles, X, Loader2 } from 'lucide-react';
import type { Difficulty } from '../types/database';

interface AICourseGeneratorProps {
  onGenerate: (courseData: GeneratedCourseData) => void;
  onCancel: () => void;
}

interface GeneratedCourseData {
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  estimated_hours: number;
  modules: Array<{
    title: string;
    description: string;
    order_index: number;
    lessons: Array<{
      title: string;
      description: string;
      lesson_type: 'video' | 'reading' | 'exercise' | 'quiz';
      duration_minutes: number;
      order_index: number;
    }>;
  }>;
}

export function AICourseGenerator({ onGenerate, onCancel }: AICourseGeneratorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('intermediate');
  const [targetAudience, setTargetAudience] = useState('');
  const [numModules, setNumModules] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

 const handleGenerate = async () => {

  if (!title.trim()) {

    setError(
      'Please enter a course title'
    );

    return;
  }

  setLoading(true);

  setError(null);

  try {

    const response = await fetch(
      'https://roadmap-generator-backend-fxmi.onrender.com/api/ai/generate-roadmap',
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({

          goal: `
            Create a complete course roadmap for:

            Course Title:
            ${title}

            Description:
            ${description}

            Category:
            ${category}

            Difficulty:
            ${difficulty}

            Target Audience:
            ${targetAudience}

            Number of Modules:
            ${numModules}

            Return structured JSON.
          `,

        }),

      }
    );

    if (!response.ok) {

      const text =
        await response.text();

      throw new Error(
        text || 'Failed to generate course'
      );
    }

    const data = await response.json();

console.log(data);

const parsedRoadmap =
  JSON.parse(data.roadmap);

console.log(parsedRoadmap);

onGenerate(parsedRoadmap);

  } catch (err) {

    console.error(err);

    setError(
      err instanceof Error
        ? err.message
        : 'Failed to generate course'
    );

  } finally {

    setLoading(false);

  }
};

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-6 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">AI Course Generator</h2>
                <p className="text-sm text-gray-500">Let AI create a complete course structure</p>
              </div>
            </div>
            <button
              onClick={onCancel}
              disabled={loading}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Course Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="e.g., Web Development Bootcamp"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="What should learners achieve from this course?"
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="e.g., Programming"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Modules
              </label>
              <input
                type="number"
                value={numModules}
                onChange={(e) => setNumModules(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                min="1"
                max="10"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Difficulty Level
            </label>
            <div className="flex gap-2">
              {(['beginner', 'intermediate', 'advanced'] as Difficulty[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  disabled={loading}
                  className={`flex-1 py-2.5 px-4 rounded-lg border text-sm font-medium capitalize transition-colors disabled:opacity-50 ${
                    difficulty === level
                      ? level === 'beginner'
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                        : level === 'intermediate'
                        ? 'bg-amber-100 border-amber-500 text-amber-800'
                        : 'bg-rose-100 border-rose-500 text-rose-800'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Audience
            </label>
            <input
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="e.g., Complete beginners, developers with 1-2 years experience"
              disabled={loading}
            />
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-purple-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">AI will generate:</p>
                <ul className="text-xs text-gray-600 mt-1 space-y-1">
                  <li>Complete course structure with {numModules} modules</li>
                  <li>Lessons for each module with appropriate types</li>
                  <li>Estimated duration and difficulty-appropriate content</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t p-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-5 py-2.5 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !title.trim()}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Course
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
