
export interface Activity {
  id: string;
  name: string;
  categoryId: string;
  color: string; // Hex color
}

export interface Category {
  id: string;
  name: string;
  themeColor: string; // Base theme color (e.g., 'blue', 'orange')
}

export interface TimeRecord {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  activityId: string;
  score: number; // 1-10
  note?: string;
}

export type GoalFrequency = 'daily' | 'weekly' | 'monthly';
export type GoalOperator = 'before' | 'after' | 'atLeast' | 'noMoreThan';

export interface Goal {
  id: string;
  name: string;
  activityId: string;
  frequency: GoalFrequency;
  operator: GoalOperator;
  targetTime?: string; // HH:mm (for before/after)
  targetValue?: number; // minutes (for atLeast/noMoreThan)
  enabled: boolean;
}

export interface AppSettings {
  interval: number; // 15, 30, 60 minutes
  startHour: number; // 0-23
  endHour: number; // 0-23
  remindersEnabled: boolean;
  reminderInterval: number; // minutes
  showLegend: boolean;
  isSingleColumnMode: boolean;
}
