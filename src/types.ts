export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  outputPreview?: string;
}

export interface AgentLog {
  id: string;
  timestamp: string;
  type: 'info' | 'plan' | 'tool' | 'reflection' | 'success' | 'error';
  message: string;
}

export interface AgentState {
  isExecuting: boolean;
  currentStep: 'idle' | 'planning' | 'executing' | 'reflecting' | 'compiling' | 'completed';
  tasks: Task[];
  logs: AgentLog[];
  elapsedTime: number; // in seconds
  docxUrl?: string;
  docxSize?: string;
  wordCount?: number;
  docTitle?: string;
  improvementReport?: {
    originalScore: number;
    improvedScore: number;
    feedback: string;
    changesMade: string;
  };
}
