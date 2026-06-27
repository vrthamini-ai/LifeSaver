export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string; // ISO date string or datetime string
  estimatedMinutes: number;
  difficulty: "Easy" | "Medium" | "Hard";
  urgency?: "High" | "Medium" | "Low";
  importance?: "High" | "Medium" | "Low";
  quadrant?: "Q1" | "Q2" | "Q3" | "Q4" | null; // Q1: Urgent & Important, Q2: Important/Not Urgent, Q3: Urgent/Not Important, Q4: Low Priority
  rationale?: string | null;
  completed: boolean;
  completedAt?: string | null;
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  frequency: "Daily" | "Weekly";
  streak: number;
  history: string[]; // List of YYYY-MM-DD dates completed
  lastCompleted: string | null;
}

export interface ScheduleBlock {
  type: "focus" | "break" | "calendar_event" | "buffer";
  title: string;
  startTime: string; // ISO String
  endTime: string; // ISO String
  taskId: string | null;
  durationMinutes: number;
  description: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  startTime: string; // ISO String
  endTime: string; // ISO String
}

export interface Message {
  id: string;
  role: "user" | "coach";
  content: string;
  timestamp: string;
}
