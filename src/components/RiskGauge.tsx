import { motion } from 'framer-motion';

export const RiskGauge = ({ score }: { score: number }) => {
  const validScore = Math.max(0, Math.min(100, score));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (validScore / 100) * circumference;
  
  let color = '#10b981'; // safe
  if (validScore > 30) color = '#f59e0b'; // warning
  if (validScore > 60) color = '#ef4444'; // critical

  return (
    <div className="relative flex items-center justify-center w-24 h-24">
      <svg className="transform -rotate-90 w-24 h-24">
        <circle cx="48" cy="48" r={radius} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-800" />
        <motion.circle 
          cx="48" cy="48" r={radius} 
          stroke={color} strokeWidth="8" fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-slate-100">{validScore}</span>
      </div>
    </div>
  );
};
