
export interface Assignment {
  id: string;
  title: string;
  dueDate: string;
  weight: number;
  completed: boolean;
  type: 'assignment' | 'exam' | 'quiz' | 'project' | 'other';
  description?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  week?: number;
  topics: string[];
}

export interface Course {
  id: string;
  name: string;
  code: string;
  instructor?: string;
  assignments: Assignment[];
  modules: CourseModule[];
  color: string;
}

export interface SyllabusData {
  courseName: string;
  courseCode: string;
  instructorName?: string;
  assignments: {
    title: string;
    dueDate: string;
    weight: number;
    type: 'assignment' | 'exam' | 'quiz' | 'project' | 'other';
    description?: string;
  }[];
  modules: {
    title: string;
    week?: number;
    topics: string[];
  }[];
}
