import "jsr:@supabase/functions-js/edge-runtime.d.ts";

interface CourseRequest {
  title: string;
  description?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  category?: string;
  targetAudience?: string;
  numModules?: number;
}

interface GeneratedModule {
  title: string;
  description: string;
  lessons: {
    title: string;
    description: string;
    lesson_type: 'video' | 'reading' | 'exercise' | 'quiz';
    duration_minutes: number;
  }[];
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function generateAICourse(request: CourseRequest): GeneratedModule[] {
  const { title, difficulty = 'intermediate', numModules = 5 } = request;

  const templates: Record<string, GeneratedModule[]> = {
    'web development': [
      {
        title: 'Introduction to Web Technologies',
        description: 'Understanding the foundational technologies that power the web',
        lessons: [
          { title: 'How the Web Works', description: 'Understanding HTTP, DNS, and browsers', lesson_type: 'video', duration_minutes: 30 },
          { title: 'HTML Fundamentals', description: 'Creating structured web documents', lesson_type: 'reading', duration_minutes: 45 },
          { title: 'CSS Basics', description: 'Styling your web pages', lesson_type: 'exercise', duration_minutes: 60 },
          { title: 'Module Quiz', description: 'Test your understanding of web basics', lesson_type: 'quiz', duration_minutes: 20 },
        ],
      },
      {
        title: 'JavaScript Essentials',
        description: 'Mastering the programming language of the web',
        lessons: [
          { title: 'JavaScript Basics', description: 'Variables, data types, and operators', lesson_type: 'video', duration_minutes: 40 },
          { title: 'Control Flow', description: 'Conditionals and loops in JavaScript', lesson_type: 'reading', duration_minutes: 35 },
          { title: 'Functions and Scope', description: 'Understanding functions and variable scope', lesson_type: 'exercise', duration_minutes: 50 },
          { title: 'DOM Manipulation', description: 'Interacting with web page elements', lesson_type: 'exercise', duration_minutes: 45 },
        ],
      },
      {
        title: 'Responsive Design',
        description: 'Building websites that work on all devices',
        lessons: [
          { title: 'Mobile-First Approach', description: 'Designing for mobile devices first', lesson_type: 'video', duration_minutes: 35 },
          { title: 'Flexbox Layout', description: 'Creating flexible layouts', lesson_type: 'exercise', duration_minutes: 50 },
          { title: 'CSS Grid', description: 'Advanced layout techniques', lesson_type: 'exercise', duration_minutes: 55 },
          { title: 'Media Queries', description: 'Responsive breakpoints', lesson_type: 'reading', duration_minutes: 30 },
        ],
      },
      {
        title: 'Backend Fundamentals',
        description: 'Understanding server-side development',
        lessons: [
          { title: 'Server Architecture', description: 'How web servers work', lesson_type: 'video', duration_minutes: 40 },
          { title: 'REST APIs', description: 'Designing and consuming APIs', lesson_type: 'reading', duration_minutes: 45 },
          { title: 'Database Basics', description: 'Introduction to databases', lesson_type: 'video', duration_minutes: 35 },
          { title: 'Authentication', description: 'User login and security', lesson_type: 'exercise', duration_minutes: 60 },
        ],
      },
      {
        title: 'Final Project',
        description: 'Build a complete web application',
        lessons: [
          { title: 'Project Planning', description: 'Designing your application', lesson_type: 'reading', duration_minutes: 30 },
          { title: 'Setting Up the Project', description: 'Project structure and tools', lesson_type: 'exercise', duration_minutes: 45 },
          { title: 'Building the Frontend', description: 'Creating the user interface', lesson_type: 'exercise', duration_minutes: 90 },
          { title: 'Connecting the Backend', description: 'API integration', lesson_type: 'exercise', duration_minutes: 75 },
          { title: 'Deployment', description: 'Deploying your application', lesson_type: 'video', duration_minutes: 40 },
        ],
      },
    ],
    'default': [
      {
        title: 'Getting Started',
        description: 'Introduction and foundational concepts',
        lessons: [
          { title: 'Course Overview', description: 'What you will learn in this course', lesson_type: 'video', duration_minutes: 15 },
          { title: 'Core Concepts', description: 'Understanding the basics', lesson_type: 'reading', duration_minutes: 30 },
          { title: 'Hands-on Introduction', description: 'First practical exercise', lesson_type: 'exercise', duration_minutes: 45 },
          { title: 'Knowledge Check', description: 'Quiz on basic concepts', lesson_type: 'quiz', duration_minutes: 15 },
        ],
      },
      {
        title: 'Building Fundamentals',
        description: 'Developing essential skills and knowledge',
        lessons: [
          { title: 'Key Principles', description: 'Understanding core principles', lesson_type: 'video', duration_minutes: 25 },
          { title: 'Best Practices', description: 'Industry standards and approaches', lesson_type: 'reading', duration_minutes: 35 },
          { title: 'Practice Exercise', description: 'Applying what you learned', lesson_type: 'exercise', duration_minutes: 50 },
        ],
      },
      {
        title: 'Intermediate Concepts',
        description: 'Moving beyond the basics',
        lessons: [
          { title: 'Advanced Techniques', description: 'Exploring advanced methods', lesson_type: 'video', duration_minutes: 30 },
          { title: 'Real-world Applications', description: 'Seeing concepts in action', lesson_type: 'reading', duration_minutes: 40 },
          { title: 'Project Work', description: 'Building something meaningful', lesson_type: 'exercise', duration_minutes: 60 },
        ],
      },
      {
        title: 'Deep Dive',
        description: 'Comprehensive understanding and mastery',
        lessons: [
          { title: 'Expert Techniques', description: 'Advanced problem solving', lesson_type: 'video', duration_minutes: 35 },
          { title: 'Case Studies', description: 'Learning from examples', lesson_type: 'reading', duration_minutes: 45 },
          { title: 'Complex Exercise', description: 'Challenging hands-on work', lesson_type: 'exercise', duration_minutes: 70 },
          { title: 'Assessment', description: 'Testing your mastery', lesson_type: 'quiz', duration_minutes: 25 },
        ],
      },
      {
        title: 'Capstone Project',
        description: 'Putting it all together',
        lessons: [
          { title: 'Project Planning', description: 'Designing your project', lesson_type: 'reading', duration_minutes: 30 },
          { title: 'Implementation', description: 'Building your project', lesson_type: 'exercise', duration_minutes: 120 },
          { title: 'Review and Polish', description: 'Refining your work', lesson_type: 'exercise', duration_minutes: 60 },
          { title: 'Final Presentation', description: 'Showcasing your achievement', lesson_type: 'video', duration_minutes: 20 },
        ],
      },
    ],
  };

  const titleLower = title.toLowerCase();
  for (const [key, value] of Object.entries(templates)) {
    if (key !== 'default' && titleLower.includes(key)) {
      return value.slice(0, numModules);
    }
  }

  return templates['default'].slice(0, numModules);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { courseRequest } = await req.json() as { courseRequest: CourseRequest };

    if (!courseRequest || !courseRequest.title) {
      return new Response(
        JSON.stringify({ error: 'Course title is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const modules = generateAICourse(courseRequest);

    const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0);
    const totalMinutes = modules.reduce((sum, m) =>
      sum + m.lessons.reduce((s, l) => s + l.duration_minutes, 0), 0
    );

    const generatedCourse = {
      title: courseRequest.title,
      description: courseRequest.description || `A comprehensive ${courseRequest.difficulty || 'intermediate'} level course on ${courseRequest.title}`,
      category: courseRequest.category || 'General',
      difficulty: courseRequest.difficulty || 'intermediate',
      estimated_hours: Math.round(totalMinutes / 60),
      modules: modules.map((module, index) => ({
        ...module,
        order_index: index,
      })),
      stats: {
        total_modules: modules.length,
        total_lessons: totalLessons,
        estimated_minutes: totalMinutes,
      },
    };

    return new Response(
      JSON.stringify({ course: generatedCourse }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';

    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
