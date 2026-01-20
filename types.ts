
export type StudyMode = 'TELEGRAM' | 'OFFLINE';

export interface StudySession {
  id: string;
  startTime: number;
  endTime?: number;
  duration: number; // in seconds
  mode: StudyMode;
  subject: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  task: string;
  completed: boolean;
}

export interface Contact {
  id: string;
  name: string;
  role: 'Parent' | 'Friend';
  avatar: string;
  lastSeen?: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  isMe: boolean;
}

export interface DoubtEntry {
  question: string;
  answer: string;
  subject: string;
  timestamp: number;
}

// Added ParentConfig interface to fix the export error in ParentNotificationCenter.tsx
export interface ParentConfig {
  email: string;
  name: string;
  notificationFrequency: 'hourly' | 'daily';
}
