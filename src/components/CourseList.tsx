// import { useState } from 'react';
// import { GraduationCap, Users, Clock, ChevronRight, Plus, Sparkles } from 'lucide-react';
// import type { Course } from '../types/database';

// interface CourseListProps {
//   courses: Course[];
//   loading: boolean;
//   onSelectCourse: (id: string) => void;
//   onCreateCourse: () => void;
//   onAIGenerate: () => void;
// }

// const difficultyColors = {
//   beginner: 'bg-emerald-100 text-emerald-800 border-emerald-200',
//   intermediate: 'bg-amber-100 text-amber-800 border-amber-200',
//   advanced: 'bg-rose-100 text-rose-800 border-rose-200',
// };

// export function CourseList({ courses, loading, onSelectCourse, onCreateCourse, onAIGenerate }: CourseListProps) {
//   if (loading) {
//     return (
//       <div className="flex items-center justify-center h-64">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-3xl font-bold text-gray-900">Course Roadmaps</h1>
//           <p className="text-gray-600 mt-1">Create and manage learning paths with prerequisites</p>
//         </div>
//         <div className="flex items-center gap-3">
//           <button
//             onClick={onAIGenerate}
//             className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all"
//           >
//             <Sparkles className="w-5 h-5" />
//             AI Generate
//           </button>
//           <button
//             onClick={onCreateCourse}
//             className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//           >
//             <Plus className="w-5 h-5" />
//             New Course
//           </button>
//         </div>
//       </div>

//       {courses.length === 0 ? (
//         <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
//           <GraduationCap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
//           <h3 className="text-xl font-semibold text-gray-900 mb-2">No courses yet</h3>
//           <p className="text-gray-600 mb-6">Create your first course roadmap or let AI generate one for you</p>
//           <div className="flex items-center justify-center gap-3">
//             <button
//               onClick={onAIGenerate}
//               className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all"
//             >
//               <Sparkles className="w-5 h-5" />
//               AI Generate
//             </button>
//             <button
//               onClick={onCreateCourse}
//               className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//             >
//               <Plus className="w-5 h-5" />
//               Create Course
//             </button>
//           </div>
//         </div>
//       ) : (
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {courses.map((course) => (
//             <button
//               key={course.id}
//               onClick={() => onSelectCourse(course.id)}
//               className="group bg-white rounded-xl border border-gray-200 p-6 text-left hover:shadow-lg hover:border-blue-300 transition-all duration-200"
//             >
//               <div className="flex items-start justify-between mb-4">
//                 <span
//                   className={`px-3 py-1 text-xs font-medium rounded-full border ${
//                     difficultyColors[course.difficulty]
//                   }`}
//                 >
//                   {course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}
//                 </span>
//                 <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
//               </div>

//               <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
//                 {course.title}
//               </h3>

//               <p className="text-gray-600 text-sm mb-4 line-clamp-2">
//                 {course.description || 'No description provided'}
//               </p>

//               <div className="flex items-center gap-4 text-sm text-gray-500">
//                 <div className="flex items-center gap-1">
//                   <Clock className="w-4 h-4" />
//                   <span>{course.estimated_hours}h</span>
//                 </div>
//                 <div className="flex items-center gap-1">
//                   <Users className="w-4 h-4" />
//                   <span>{course.category}</span>
//                 </div>
//               </div>
//             </button>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

































import {
  GraduationCap,
  Clock,
  ChevronRight,
  Plus,
  Sparkles,
  BookOpen
} from 'lucide-react';

interface Lesson {
  title: string;
  description: string;
  lesson_type: string;
  duration_minutes: number;
}

interface Module {
  title: string;
  description: string;
  lessons: Lesson[];
}

interface Course {
  id?: string;
  title: string;
  description?: string;
  difficulty?: string;
  category?: string;
  estimated_hours?: number;
  modules?: Module[];
}

interface CourseListProps {
  courses: Course[];
  loading: boolean;
  onSelectCourse: (course: Course) => void;
  onCreateCourse: () => void;
  onAIGenerate: () => void;
}

const difficultyColors: any = {

  beginner:
    'bg-emerald-100 text-emerald-800 border-emerald-200',

  intermediate:
    'bg-amber-100 text-amber-800 border-amber-200',

  advanced:
    'bg-rose-100 text-rose-800 border-rose-200',

};

export function CourseList({
  courses,
  loading,
  onSelectCourse,
  onCreateCourse,
  onAIGenerate,
}: CourseListProps) {

  if (loading) {

    return (

      <div
        className="
          flex
          items-center
          justify-center
          h-64
        "
      >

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

  return (

    <div className="space-y-6">

      {/* HEADER */}

      <div
        className="
          flex
          items-center
          justify-between
        "
      >

        <div>

          <h1
            className="
              text-3xl
              font-bold
              text-gray-900
            "
          >
            Course Roadmaps
          </h1>

          <p
            className="
              text-gray-600
              mt-1
            "
          >
            Create and manage AI-generated learning paths
          </p>

        </div>

        <div
          className="
            flex
            items-center
            gap-3
          "
        >

          <button
            onClick={onAIGenerate}
            className="
              flex
              items-center
              gap-2
              px-4
              py-2
              bg-gradient-to-r
              from-purple-600
              to-pink-600
              text-white
              rounded-xl
              hover:scale-105
              transition-all
            "
          >

            <Sparkles
              className="
                w-5
                h-5
              "
            />

            AI Generate

          </button>

          <button
            onClick={onCreateCourse}
            className="
              flex
              items-center
              gap-2
              px-4
              py-2
              bg-blue-600
              text-white
              rounded-xl
              hover:bg-blue-700
              transition-all
            "
          >

            <Plus
              className="
                w-5
                h-5
              "
            />

            New Course

          </button>

        </div>

      </div>

      {/* EMPTY */}

      {courses.length === 0 ? (

        <div
          className="
            text-center
            py-20
            bg-white
            rounded-2xl
            border
            border-gray-200
          "
        >

          <GraduationCap
            className="
              w-16
              h-16
              text-gray-400
              mx-auto
              mb-4
            "
          />

          <h3
            className="
              text-2xl
              font-bold
              text-gray-900
            "
          >
            No Courses Yet
          </h3>

          <p
            className="
              text-gray-600
              mt-2
              mb-6
            "
          >
            Generate your first AI roadmap
          </p>

          <button
            onClick={onAIGenerate}
            className="
              inline-flex
              items-center
              gap-2
              px-5
              py-3
              bg-gradient-to-r
              from-purple-600
              to-pink-600
              text-white
              rounded-xl
            "
          >

            <Sparkles
              className="
                w-5
                h-5
              "
            />

            Generate Course

          </button>

        </div>

      ) : (

        <div
          className="
            grid
            grid-cols-1
            md:grid-cols-2
            lg:grid-cols-3
            gap-6
          "
        >

          {courses.map(
            (
              course,
              index
            ) => {

              const totalLessons =
                course.modules?.reduce(
                  (
                    acc,
                    module
                  ) =>
                    acc +
                    module.lessons.length,
                  0
                ) || 0;

              const totalDuration =
                course.modules?.reduce(
                  (
                    acc,
                    module
                  ) =>
                    acc +
                    module.lessons.reduce(
                      (
                        sum,
                        lesson
                      ) =>
                        sum +
                        lesson.duration_minutes,
                      0
                    ),
                  0
                ) || 0;

              return (

                <button
                  key={
                    course.id ||
                    index
                  }
                  onClick={() =>
                    onSelectCourse(
                      course
                    )
                  }
                  className="
                    group
                    bg-white
                    rounded-2xl
                    border
                    border-gray-200
                    p-6
                    text-left
                    hover:shadow-xl
                    hover:border-blue-300
                    transition-all
                  "
                >

                  <div
                    className="
                      flex
                      items-center
                      justify-between
                      mb-4
                    "
                  >

                    <span
                      className={`
                        px-3
                        py-1
                        text-xs
                        font-medium
                        rounded-full
                        border
                        ${
                          difficultyColors[
                            course.difficulty?.toLowerCase()
                          ] ||
                          'bg-gray-100 text-gray-700 border-gray-200'
                        }
                      `}
                    >

                      {
                        course.difficulty ||
                        'AI Generated'
                      }

                    </span>

                    <ChevronRight
                      className="
                        w-5
                        h-5
                        text-gray-400
                        group-hover:text-blue-600
                      "
                    />

                  </div>

                  <h3
                    className="
                      text-xl
                      font-bold
                      text-gray-900
                      mb-2
                    "
                  >
                    {course.title}
                  </h3>

                  <p
                    className="
                      text-gray-600
                      text-sm
                      mb-5
                      line-clamp-2
                    "
                  >
                    {
                      course.description ||
                      'No description'
                    }
                  </p>

                  <div
                    className="
                      flex
                      items-center
                      gap-4
                      text-sm
                      text-gray-500
                    "
                  >

                    <div
                      className="
                        flex
                        items-center
                        gap-1
                      "
                    >

                      <BookOpen
                        className="
                          w-4
                          h-4
                        "
                      />

                      {totalLessons} lessons

                    </div>

                    <div
                      className="
                        flex
                        items-center
                        gap-1
                      "
                    >

                      <Clock
                        className="
                          w-4
                          h-4
                        "
                      />

                      {
                        Math.round(
                          totalDuration / 60
                        )
                      }h

                    </div>

                  </div>

                </button>
              );
            }
          )}

        </div>
      )}

    </div>
  );
}
