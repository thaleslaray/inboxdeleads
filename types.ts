export enum Priority {
  HOT = 'HOT',
  WARM = 'WARM',
  COLD = 'COLD'
}

export enum LeadStatus {
  NEW = 'NEW',
  VIEWED = 'VIEWED',
  REPLIED = 'REPLIED',
  DISMISSED = 'DISMISSED'
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone?: string;
  message: string;
  source: string;
  timestamp: Date;
  priority: Priority;
  status: LeadStatus;
  confidenceScore?: number; // 0-100
  notes?: string;
}

export type LeadFilter = 'ALL' | Priority;

export interface WebhookLog {
  id: string;
  status: number;
  source: string;
  timestamp: string;
  payload_summary: string;
}

export interface CorrectionLog {
  id: string;
  leadName: string;
  originalPriority: Priority;
  newPriority: Priority;
  correctedBy: string;
  timestamp: Date;
  reason?: string;
}