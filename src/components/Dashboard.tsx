import { useState, useEffect  } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useScanHistory } from '../hooks/useScanHistory';
import { RiskGauge } from './RiskGauge';
import { Clock, Smartphone, FileText, Search, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const getLevelBadge = (score: number) => {
  if (score <= 20) return { label: 'Recruit', color: 'text-slate-400 bg-slate-800' };
  if (score <= 40) return { label: 'Analyst', color: 'text-cyan-400 bg-cyan-900/30' };
  if (score <= 60) return { label: 'Defender', color: 'text-indigo-400 bg-indigo-900/30' };
  if (score <= 80) return { label: 'Expert', color: 'text-fuchsia-400 bg-fuchsia-900/30' };
  return { label: 'Shield Elite', color: 'text-amber-400 bg-amber-900/30' };
};

export default function Dashboard({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { scans, totalScans, threatsFound, safeScans, pieData } = useScanHistory();
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setUptime(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const recentScans = scans.slice(0, 5);
  const trendData = [...scans].slice(0, 7).reverse().map((s, i) => ({
    name: `Scan ${i + 1}`,
    score: s.risk_score
  }));
  
  const avgScore = scans.length > 0 ? Math.round(scans.reduce((acc, s) => acc + s.risk_score, 0) / scans.length) : 0;
  const healthScore = Math.max(0, 100 - avgScore);
  const badge = getLevelBadge(healthScore);

  const modules = [
    { id: 'ANALYZER', label: 'Threat Analyzer', desc: 'Scan text & images for general risks', icon: Activity, color: 'text-cyan-400' },
    { id: 'WHATSAPP', label: 'WhatsApp Scanner', desc: 'Verify incoming forwards', icon: Smartphone, color: 'text-emerald-400' },
    { id: 'DOCUMENTS', label: 'Document Forensics', desc: 'Analyze PDFs & receipts', icon: FileText, color: 'text-indigo-400' },
    { id: 'URL', label: 'URL Scanner', desc: 'Check link safety', icon: Search, color: 'text-fuchsia-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-400">Security Command Center</h2>
          <div className="flex items-center gap-2 text-sm text-slate-400 mt-1 font-mono">
             <Clock className="w-4 h-4" /> UPTIME: <span className="text-cyan-400">{formatUptime(uptime)}</span>
          </div>
        </div>
        <div className="flex bg-[#080d14] border border-slate-800 rounded-xl p-3 items-center gap-4 shadow-lg shadow-black/50">
           <RiskGauge score={healthScore} />
           <div className="flex flex-col">
             <span className="text-sm text-slate-400 uppercase tracking-wider font-semibold">System Health</span>
             <span className={`text-sm px-2 py-0.5 rounded border border-current w-max mt-1 font-semibold ${badge.color}`}>{badge.label}</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-[#080d14] border border-slate-800 p-5 rounded-xl backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
          <div className="text-slate-400 text-sm font-medium">Total Scans</div>
          <div className="text-3xl font-bold text-slate-100 mt-2">{totalScans}</div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-[#080d14] border border-slate-800 p-5 rounded-xl backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
          <div className="text-slate-400 text-sm font-medium">Threats Found</div>
          <div className="text-3xl font-bold text-red-400 mt-2">{threatsFound}</div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-[#080d14] border border-slate-800 p-5 rounded-xl backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
          <div className="text-slate-400 text-sm font-medium">Safe Scans</div>
          <div className="text-3xl font-bold text-emerald-400 mt-2">{safeScans}</div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="lg:col-span-2 bg-[#080d14] border border-slate-800 rounded-xl p-5 shadow-lg">
          <h3 className="text-lg font-bold mb-4 text-slate-200">Threat Trend (Last 7 Scans)</h3>
          <div className="h-64">
            {trendData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={trendData}>
                 <defs>
                   <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.8}/>
                     <stop offset="95%" stopColor="#00e5ff" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <XAxis dataKey="name" stroke="#334155" tick={{fill: '#94a3b8'}} />
                 <YAxis stroke="#334155" tick={{fill: '#94a3b8'}} />
                 <Tooltip 
                   contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }}
                   itemStyle={{ color: '#00e5ff' }}
                 />
                 <Area type="monotone" dataKey="score" stroke="#00e5ff" fillOpacity={1} fill="url(#colorScore)" />
               </AreaChart>
             </ResponsiveContainer>
            ) : (
               <div className="h-full flex items-center justify-center text-slate-500">No scan history available.</div>
            )}
           
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="bg-[#080d14] border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col">
          <h3 className="text-lg font-bold mb-4 text-slate-200">Scan Breakdown</h3>
          <div className="flex-1 min-h-[200px]">
            {totalScans > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
            ) : (
               <div className="h-full flex items-center justify-center text-slate-500">No data</div>
            )}
            
          </div>
          <div className="flex justify-center gap-4 mt-2 text-sm">
             {pieData.map(d => (
                <div key={d.name} className="flex items-center gap-1">
                   <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.fill }}></div>
                   <span className="text-slate-400">{d.name}</span>
                </div>
             ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-200">Quick Tools</h3>
          <div className="grid grid-cols-2 gap-4">
            {modules.map(mod => (
              <button 
                key={mod.id} 
                onClick={() => onNavigate(mod.id)}
                className="bg-[#080d14] border border-slate-800 p-4 rounded-xl text-left hover:bg-slate-800/50 hover:border-slate-700 transition-all group"
              >
                <mod.icon className={`w-6 h-6 mb-2 ${mod.color} group-hover:scale-110 transition-transform`} />
                <div className="font-bold text-slate-200">{mod.label}</div>
                <div className="text-xs text-slate-400 mt-1 line-clamp-2">{mod.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-200">Recent Activity</h3>
          <div className="bg-[#080d14] border border-slate-800 rounded-xl overflow-hidden shadow-lg">
            {recentScans.length > 0 ? (
               <div className="divide-y divide-slate-800">
               {recentScans.map(scan => (
                 <div key={scan.id} className="p-4 hover:bg-slate-800/30 transition-colors flex items-center justify-between">
                   <div className="flex-1 min-w-0 pr-4">
                     <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-slate-200">{scan.module}</span>
                        <span className="text-xs text-slate-500 font-mono">{new Date(scan.timestamp).toLocaleTimeString()}</span>
                     </div>
                     <div className="text-xs text-slate-400 truncate">{scan.classification}</div>
                   </div>
                   <div className={`px-2 py-1 rounded text-xs font-bold border ${scan.risk_score > 60 ? 'border-red-500/50 text-red-400 bg-red-500/10' : scan.risk_score > 30 ? 'border-orange-500/50 text-orange-400 bg-orange-500/10' : 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10'}`}>
                     SCORE: {scan.risk_score}
                   </div>
                 </div>
               ))}
             </div>
            ) : (
               <div className="p-8 text-center text-slate-500">No activity yet. Run a scan to populate history.</div>
            )}
           
          </div>
        </div>
      </div>
    </div>
  );
}
