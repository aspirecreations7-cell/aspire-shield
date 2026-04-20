export type Tab = 'DASHBOARD' | 'ANALYZER' | 'HONEYTRAP' | 'WHATSAPP' | 'DOCUMENTS' | 'PAYMENT' | 'URL' | 'OSINT' | 'INDIA_MAP' | 'REPORT' | 'AI_AGENT' | 'ABOUT';

export interface RiskAssessment {
  risk_score: number;
  trust_level: 'High' | 'Medium' | 'Low' | 'Critical';
  classification: string;
  reasoning_summary: string;
  key_risk_indicators: string[];
  safety_recommendation: string;
}

export interface ScanRecord {
  id: string;
  timestamp: string;
  module: string;
  input_snippet: string;
  risk_score: number;
  classification: string;
}

export interface SecurityAlert {
  id: string;
  title: string;
  message: string;
  type: 'critical' | 'warning' | 'info';
  timestamp: Date;
  read: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
}
