
export enum UserRole {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  PARENT = 'PARENT'
}

export enum ProficiencyLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED'
}

export enum SupportedLanguage {
  ENGLISH = 'English',
  HINDI = 'Hindi',
  TELUGU = 'Telugu'
}

export type Emotion = 'happy' | 'frustrated' | 'confused' | 'neutral' | 'excited';

export interface Badge {
  id: string;
  name: string;
  icon: string;
  unlockedAt?: number;
}

export interface WeeklyPlanItem {
  day: string;
  topic: string;
  subject?: string;
  completed: boolean;
}

export interface Quest {
  id: string;
  description: string;
  target: number;
  current: number;
  xpReward: number;
  completed: boolean;
}

export enum League {
  BRONZE = 'Bronze',
  SILVER = 'Silver',
  GOLD = 'Gold',
  DIAMOND = 'Diamond'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  level: ProficiencyLevel;
  language: SupportedLanguage;
  xp: number;
  streak: number;
  badges: Badge[];
  weeklyPlan: WeeklyPlanItem[];
  league: League;
  quests: Quest[];
  trickyWords: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: number;
  isOffline?: boolean;
  sentiment?: Emotion;
  feedback?: {
    grammarCorrection?: string;
    vocabularyTip?: string;
    pronunciationFeedback?: string;
    score: number; // 1-10
  };
}

export interface LeaderboardEntry {
  name: string;
  xp: number;
  level: string;
  isCurrentUser?: boolean;
}

export interface TeacherInsight {
  type: 'at-risk' | 'strength' | 'topic';
  title: string;
  description: string;
  studentsCount: number;
}
