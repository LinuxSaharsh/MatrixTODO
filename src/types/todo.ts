export type Priority = 'urgent-important' | 'important' | 'urgent' | 'neither';

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  dueDate?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  overdueReason?: string;
}

export interface QuadrantConfig {
  id: Priority;
  title: string;
  description: string;
  color: string;
  bgGradient: string;
  borderColor: string;
}

export const QUADRANTS: Record<Priority, QuadrantConfig> = {
  'urgent-important': {
    id: 'urgent-important',
    title: 'Do First',
    description: 'Important & Urgent',
    color: 'do-first',
    bgGradient: 'bg-gradient-do-first',
    borderColor: 'border-do-first-border',
  },
  'important': {
    id: 'important',
    title: 'Schedule',
    description: 'Important, Not Urgent',
    color: 'schedule',
    bgGradient: 'bg-gradient-schedule',
    borderColor: 'border-schedule-border',
  },
  'urgent': {
    id: 'urgent',
    title: 'Delegate',
    description: 'Urgent, Not Important',
    color: 'delegate',
    bgGradient: 'bg-gradient-delegate',
    borderColor: 'border-delegate-border',
  },
  'neither': {
    id: 'neither',
    title: 'Eliminate',
    description: 'Neither Important nor Urgent',
    color: 'eliminate',
    bgGradient: 'bg-gradient-eliminate',
    borderColor: 'border-eliminate-border',
  },
};