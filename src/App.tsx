import { useState } from 'react';
import { GraduationCap, LogOut, User } from 'lucide-react';
import { CourseList } from './components/CourseList';
import { CourseDetail } from './components/CourseDetail';
import { CourseForm } from './components/CourseForm';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { AICourseGenerator } from './components/AICourseGenerator';
import { useCourses, useCourse, useCourseMutations } from './hooks/useCourses';
import { useAuth } from './contexts/AuthContext';
import type { Course } from './types/database';

type View = 'list' | 'detail';
type AuthView = 'login' | 'register';

function App() {
  const [view, setView] = useState<View>('list');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [authView, setAuthView] = useState<AuthView>('login');
const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const { user, loading: authLoading, signOut } = useAuth();
  // const { courses, loading: coursesLoading, refetch: refetchCourses } = useCourses();
  const { course, loading: courseLoading, refetch: refetchCourse } = useCourse(selectedCourseId);
  const mutations = useCourseMutations();
const [courses, setCourses] =
  useState<any[]>([]);
const [loading, setLoading] =
  useState(false);

const [showAIModal, setShowAIModal] =
  useState(false);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSelectCourse = (id: string) => {
    setSelectedCourseId(id);
    setView('detail');
  };

  const handleCreateCourse = () => {
    setEditingCourse(null);
    setShowCourseForm(true);
  };

  const handleEditCourse = () => {
    if (course) {
      setEditingCourse(course);
      setShowCourseForm(true);
    }
  };

  const handleDeleteCourse = async () => {
    if (!course) return;

    if (confirm('Are you sure you want to delete this course? This will also delete all modules and lessons.')) {
      try {
        await mutations.deleteCourse(course.id);
        showNotification('success', 'Course deleted successfully');
        setView('list');
        setSelectedCourseId(null);
        refetchCourses();
      } catch {
        showNotification('error', 'Failed to delete course');
      }
    }
  };

  const handleSaveCourse = async (data: Omit<Course, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => {
    try {
      if (editingCourse) {
        await mutations.updateCourse(editingCourse.id, data);
        showNotification('success', 'Course updated successfully');
      } else {
        const newCourse = await mutations.createCourse(data);
        showNotification('success', 'Course created successfully');
        if (newCourse) {
          handleSelectCourse(newCourse.id);
        }
      }
      setShowCourseForm(false);
      setEditingCourse(null);
      refetchCourses();
      if (selectedCourseId) {
        refetchCourse();
      }
    } catch {
      showNotification('error', 'Failed to save course');
    }
  };

  const handleBack = () => {
    setView('list');
    setSelectedCourseId(null);
  };

  const handleAIGenerate = async (courseData: any) => {
    try {
      const newCourse = await mutations.createCourse({
        title: courseData.title,
        description: courseData.description,
        category: courseData.category,
        difficulty: courseData.difficulty,
        estimated_hours: courseData.estimated_hours,
      });

      if (newCourse && courseData.modules) {
        for (const [moduleIndex, module] of courseData.modules.entries()) {
          const newModule = await mutations.createModule({
            course_id: newCourse.id,
            title: module.title,
            description: module.description,
            order_index: moduleIndex,
          });

          if (newModule && module.lessons) {
            for (const [lessonIndex, lesson] of module.lessons.entries()) {
              await mutations.createLesson({
                module_id: newModule.id,
                title: lesson.title,
                description: lesson.description,
                content: '',
                lesson_type: lesson.lesson_type,
                duration_minutes: lesson.duration_minutes,
                order_index: lessonIndex,
              });
            }
          }
        }
      }

      showNotification('success', 'AI-generated course created successfully!');
      setShowAIGenerator(false);
      refetchCourses();
      if (newCourse) {
        handleSelectCourse(newCourse.id);
      }
    } catch (error) {
      showNotification('error', 'Failed to create AI-generated course');
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return authView === 'login' ? (
      <Login onSwitchToRegister={() => setAuthView('register')} />
    ) : (
      <Register onSwitchToLogin={() => setAuthView('login')} />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setView('list');
                setSelectedCourseId(null);
              }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Course Roadmap Generator</h1>
                <p className="text-xs text-gray-500">Plan learning paths with prerequisites</p>
              </div>
            </button>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <User className="w-4 h-4" />
                <span>{user.email}</span>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {notification && (
        <div
          className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-lg shadow-lg ${
            notification.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {notification.message}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'list' ? (
          <CourseList
             courses={courses}
  loading={loading}

  onSelectCourse={(course) => {

    setSelectedCourse(course);

  }}

  onCreateCourse={() => {}}

  onAIGenerate={() => {

    setShowAIModal(true);

  }}
          />
        ) : course ? (
          <CourseDetail
            course={course}
            loading={courseLoading}
            onBack={handleBack}
            onEditCourse={handleEditCourse}
            onDeleteCourse={handleDeleteCourse}
            onRefresh={() => {
              refetchCourse();
              refetchCourses();
            }}
          />
        ) : courseLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-600">Course not found</p>
            <button
              onClick={handleBack}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Courses
            </button>
          </div>
        )}
      </main>

      {showCourseForm && (
        <CourseForm
          course={editingCourse}
          onSave={handleSaveCourse}
          onCancel={() => {
            setShowCourseForm(false);
            setEditingCourse(null);
          }}
        />
      )}

      {showAIGenerator && (
        <AICourseGenerator
          onGenerate={(course) => {

    const newCourse = {
      ...course,

      id: Date.now().toString(),

      difficulty: 'Beginner',

      category: 'Programming',
    };

    // ADD TO HOMEPAGE LIST
    setCourses((prev) => [
      newCourse,
      ...prev,
    ]);

    // OPEN DETAIL PAGE
    setSelectedCourse(newCourse);

  }}
          onCancel={() => setShowAIModal(false)}
        />
      )}

      {showAIModal && (

  <AICourseGenerator

    onClose={() =>
      setShowAIModal(false)
    }

    onGenerate={(course) => {

      const newCourse = {
        ...course,
        id: Date.now().toString(),
      };

      setCourses((prev) => [
        newCourse,
        ...prev,
      ]);

      setSelectedCourse(newCourse);

      setShowAIModal(false);

    }}

  />

)}

      {selectedCourse && (

  <CourseDetail
    course={selectedCourse}
    loading={false}
    onBack={() =>
      setSelectedCourse(null)
    }
  />

)}
    </div>
  );
}

export default App;
