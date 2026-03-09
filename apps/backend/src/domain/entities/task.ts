export type TaskStatus = 'PENDING' | 'DONE';

export interface Task {
  id: string;
  ownerId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewTaskData {
  title: string;
  description?: string;
}
