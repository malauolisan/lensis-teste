
export enum UserRole {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  DIRECTOR = 'DIRECTOR',
  SYSTEM_DIRECTOR = 'SYSTEM_DIRECTOR'
}

export type QuestionDifficulty = 'Fácil' | 'Médio' | 'Difícil';
export type GradeLevel = '1º Ano' | '2º Ano' | '3º Ano' | '4º Ano' | '5º Ano' | '6º Ano' | '7º Ano' | '8º Ano' | '9º Ano' | '1ª Série EM' | '2ª Série EM' | '3ª Série EM';
export type Shift = 'Matutino' | 'Vespertino' | 'Noturno' | 'Integral';
export type ExamDisplayMode = 'SINGLE_PER_PAGE' | 'ALL_IN_PAGE';

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'pdf' | 'doc' | 'other';
  url: string; // Base64 data em ambiente demo
}

export interface User {
  id: string;
  registration: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  schoolId?: string; 
  classId?: string;
  gradeLevel?: GradeLevel;
  shift?: Shift;
  schoolIds?: string[];
  classIds?: string[];
  gradeLevels?: GradeLevel[];
  shifts?: Shift[];
  disciplines?: string[];
  biometricId?: string;
}

export interface Class {
  id: string;
  name: string;
  schoolId: string;
  grade: GradeLevel;
  shift: Shift;
  teacherIds: string[];
  studentIds: string[];
}

export interface LessonPlan {
  id: string;
  teacherId: string;
  schoolId: string;
  classId: string;
  gradeLevel: GradeLevel;
  discipline: string; 
  descriptorCode?: string; 
  title: string;
  duration: string;
  content: string[];
  objectives: string[];
  methodology: string;
  development: string;
  materials: string;
  evaluation: string;
  bibliography: string; // Renomeado de references
  reflection?: string;
  attachments?: Attachment[];
  createdAt: string;
}

export interface CoursePlan {
  id: string;
  teacherId: string;
  schoolId: string;
  gradeLevel: GradeLevel;
  discipline: string;
  period: string;
  competencies: string;
  contentMap: string;
  methodologicalStrategy: string;
  bibliography: string; // Renomeado de references
  createdAt: string;
}

export interface IRTParameters {
  a: number;
  b: number;
  c: number;
}

export interface TCTIndices {
  difi?: number;
  discr?: number;
  abai?: number;
  acim?: number;
  bis?: number;
}

export interface Descriptor {
  code: string;
  title: string;
  description: string;
}

export interface Question {
  id: string;
  code: string;
  text: string;
  options: string[];
  correctAnswer: number;
  parameters: IRTParameters;
  tct?: TCTIndices;
  scaleScore?: number; 
  subject: string;
  descriptor: string;
  difficulty: QuestionDifficulty;
  author: string;
  tags: string[];
  attachments?: Attachment[];
  createdAt: string;
}

export interface Exam {
  id: string;
  title: string;
  questions: Question[];
  teacherId: string;
  schoolId: string;
  createdAt: string;
  code: string; 
  targetClassId?: string;
  timeLimitMinutes: number; 
  displayMode: ExamDisplayMode;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  studentId: string;
  schoolId: string;
  classId: string;
  responses: number[];
  scoreTRI: number;
  correctCount: number;
  completedAt: string;
  timeTakenSeconds: number;
}

export interface School {
  id: string;
  name: string;
  city: string;
  logoUrl?: string;
}