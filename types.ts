export interface UserProfile {
  name: string;
  age: string;
  history: string;
  notes: string;
  language: 'en' | 'es' | 'fr';
  avatar?: string;
  theme?: 'light' | 'dark';
  usageCount?: number;
}

export interface AdviceData {
  potentialCauses: string[];
  remedies: { method: string; explanation: string }[];
  redFlags: string[];
}

export interface IllnessRecord {
  id: string;
  illness: string;
  symptoms: string;
  startDate: string; // ISO string
  endDate?: string; // ISO string
  recoveryDays?: number;
  adviceRecieved?: AdviceData | string; // Support legacy string or new structured data
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Doctor {
  name: string;
  address: string;
  rating?: string;
  uri?: string;
}

export enum AppView {
  DASHBOARD = 'dashboard',
  CHECKER = 'checker',
  CHAT = 'chat',
  DOCTORS = 'doctors',
  PROFILE = 'profile'
}