import { useState } from 'react';

import {
  ArrowLeft,
  Clock,
  ChevronRight,
  PlayCircle,
  FileText,
  Code,
  HelpCircle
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
  title: string;
  description: string;
  modules: Module[];
}

interface CourseDetailProps {
  course: Course;
  loading: boolean;
  onBack: () => void;
}

const lessonStyles: any = {

  video: {
    icon: PlayCircle,
    border:
      'border-red-200',
    bg:
      'bg-red-50',
    iconBg:
      'bg-red-100',
    iconColor:
      'text-red-500',
  },

  reading: {
    icon: FileText,
    border:
      'border-blue-200',
    bg:
      'bg-blue-50',
    iconBg:
      'bg-blue-100',
    iconColor:
      'text-blue-500',
  },

  exercise: {
    icon: Code,
    border:
      'border-green-200',
    bg:
      'bg-green-50',
    iconBg:
      'bg-green-100',
    iconColor:
      'text-green-500',
  },

  quiz: {
    icon: HelpCircle,
    border:
      'border-purple-200',
    bg:
      'bg-purple-50',
    iconBg:
      'bg-purple-100',
    iconColor:
      'text-purple-500',
  },

  project: {
    icon: Code,
    border:
      'border-emerald-200',
    bg:
      'bg-emerald-50',
    iconBg:
      'bg-emerald-100',
    iconColor:
      'text-emerald-500',
  },

};

export function CourseDetail({
  course,
  loading,
  onBack,
}: CourseDetailProps) {

  const [viewMode, setViewMode] =
    useState<'roadmap' | 'list'>(
      'roadmap'
    );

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

  const totalLessons =
    course.modules.reduce(
      (acc, module) =>
        acc + module.lessons.length,
      0
    );

  const totalDuration =
    course.modules.reduce(
      (acc, module) =>
        acc +
        module.lessons.reduce(
          (sum, lesson) =>
            sum +
            lesson.duration_minutes,
          0
        ),
      0
    );

  return (

    <div className="space-y-8 m-20">

      {/* TOP HEADER */}

      <div
        className="
          flex
          items-center
          justify-between
        "
      >

        <div
          className="
            flex
            items-center
            gap-4
          "
        >

          <button
            onClick={onBack}
            className="
              p-2
              rounded-lg
              hover:bg-gray-100
            "
          >

            <ArrowLeft
              className="
                w-5
                h-5
                text-gray-600
              "
            />

          </button>

          <div>

            <h1
              className="
                text-3xl
                font-bold
                text-gray-900
              "
            >
              {course.title}
            </h1>

            <p className="text-gray-500">
              {course.description}
            </p>

          </div>

        </div>

      </div>

      {/* STATS */}

      <div
        className="
          grid
          grid-cols-3
          gap-4
        "
      >

        <div
          className="
            bg-white
            border
            border-gray-200
            rounded-xl
            p-5
          "
        >

          <p className="text-sm text-gray-500">
            Modules
          </p>

          <h2
            className="
              text-2xl
              font-bold
              mt-1
            "
          >
            {course.modules.length}
          </h2>

        </div>

        <div
          className="
            bg-white
            border
            border-gray-200
            rounded-xl
            p-5
          "
        >

          <p className="text-sm text-gray-500">
            Lessons
          </p>

          <h2
            className="
              text-2xl
              font-bold
              mt-1
            "
          >
            {totalLessons}
          </h2>

        </div>

        <div
          className="
            bg-white
            border
            border-gray-200
            rounded-xl
            p-5
          "
        >

          <p className="text-sm text-gray-500">
            Duration
          </p>

          <h2
            className="
              text-2xl
              font-bold
              mt-1
            "
          >
            {Math.round(
              totalDuration / 60
            )}h
          </h2>

        </div>

      </div>

      {/* ROADMAP */}

      <div className="space-y-12">

        {course.modules.map(
          (
            module,
            moduleIdx
          ) => (

            <div
              key={moduleIdx}
              className="
                relative
              "
            >

              {/* MODULE HEADER */}

              <div
                className="
                  flex
                  items-center
                  gap-4
                  mb-6
                "
              >

                <div
                  className="
                    w-16
                    h-16
                    rounded-2xl
                    bg-gradient-to-br
                    from-blue-500
                    to-blue-700
                    text-white
                    flex
                    items-center
                    justify-center
                    text-xl
                    font-bold
                    shadow-lg
                  "
                >

                  M{moduleIdx + 1}

                </div>

                <div>

                  <h2
                    className="
                      text-2xl
                      font-bold
                      text-gray-900
                    "
                  >
                    {module.title}
                  </h2>

                  <p className="text-gray-500">
                    {
                      module.lessons.length
                    } lessons
                  </p>

                </div>

              </div>

              {/* LESSONS */}

              <div
                className="
                  ml-8
                  border-l-2
                  border-gray-200
                  pl-8
                  space-y-5
                "
              >

                {module.lessons.map(
                  (
                    lesson,
                    lessonIdx
                  ) => {

                    const style =
                      lessonStyles[
                        lesson.lesson_type
                      ] ||
                      lessonStyles.video;

                    const Icon =
                      style.icon;

                    return (

                      <div
                        key={lessonIdx}
                        className="
                          relative
                        "
                      >

                        {/* TIMELINE DOT */}

                        <div
                          className="
                            absolute
                            -left-[41px]
                            top-8
                            w-4
                            h-4
                            bg-white
                            border-2
                            border-gray-400
                            rounded-full
                          "
                        ></div>

                        {/* CARD */}

                        <div
                          className={`
                            rounded-2xl
                            border
                            p-5
                            transition-all
                            hover:shadow-md
                            ${style.border}
                            ${style.bg}
                          `}
                        >

                          <div
                            className="
                              flex
                              justify-between
                              items-start
                            "
                          >

                            <div
                              className="
                                flex
                                gap-4
                              "
                            >

                              {/* ICON */}

                              <div
                                className={`
                                  w-12
                                  h-12
                                  rounded-xl
                                  flex
                                  items-center
                                  justify-center
                                  ${style.iconBg}
                                `}
                              >

                                <Icon
                                  className={`
                                    w-6
                                    h-6
                                    ${style.iconColor}
                                  `}
                                />

                              </div>

                              {/* CONTENT */}

                              <div>

                                <h3
                                  className="
                                    text-lg
                                    font-semibold
                                    text-gray-900
                                  "
                                >
                                  {lesson.title}
                                </h3>

                                <p
                                  className="
                                    text-gray-600
                                    mt-1
                                  "
                                >
                                  {
                                    lesson.description
                                  }
                                </p>

                                <div
                                  className="
                                    flex
                                    items-center
                                    gap-2
                                    mt-3
                                    text-sm
                                    text-gray-500
                                  "
                                >

                                  <Clock
                                    className="
                                      w-4
                                      h-4
                                    "
                                  />

                                  {
                                    lesson.duration_minutes
                                  } mins

                                  {/* <span>
                                    •
                                  </span> */}

                                  {/* <span className="capitalize">
                                    {
                                      lesson.lesson_type
                                    }
                                  </span> */}

                                </div>

                              </div>

                            </div>

                            {/* ARROW */}

                            <ChevronRight
                              className="
                                w-5
                                h-5
                                text-gray-400
                              "
                            />

                          </div>

                        </div>

                      </div>
                    );
                  }
                )}

              </div>

            </div>
          )
        )}

      </div>

    </div>
  );
}