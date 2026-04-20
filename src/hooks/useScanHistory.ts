import { useState, useEffect } from 'react';
import type { ScanRecord } from '../types';

const STORAGE_KEY = 'aspire_shield_scans';

export function useScanHistory() {
  const [scans, setScans] = useState<ScanRecord[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setScans(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse scan history', e);
      }
    }
  }, []);

  const addScan = (record: Omit<ScanRecord, 'id' | 'timestamp'>) => {
    const newRecord: ScanRecord = {
      ...record,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
    };
    setScans(prev => {
      const updated = [newRecord, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const clearHistory = () => {
    setScans([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const totalScans = scans.length;
  const threatsFound = scans.filter(s => s.risk_score > 60).length;
  const safeScans = totalScans - threatsFound;

  const pieData = [
    { name: 'Safe', value: scans.filter(s => s.risk_score <= 30).length, fill: '#10b981' },
    { name: 'Suspicious', value: scans.filter(s => s.risk_score > 30 && s.risk_score <= 60).length, fill: '#f59e0b' },
    { name: 'Danger', value: scans.filter(s => s.risk_score > 60).length, fill: '#ef4444' },
  ];

  return { scans, addScan, clearHistory, totalScans, threatsFound, safeScans, pieData };
}
