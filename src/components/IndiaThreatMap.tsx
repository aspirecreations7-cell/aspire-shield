import { useState  } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Network } from 'lucide-react';

const HIGH_RISK_STATES = [
  { id: 'DL', name: 'Delhi', pos: { top: '25%', left: '46%' }, level: 'Critical', count: '142,050', threats: ['Phishing', 'Tech Support Fraud', 'UPI Scams'] },
  { id: 'UP', name: 'Uttar Pradesh', pos: { top: '35%', left: '55%' }, level: 'High', count: '89,400', threats: ['Job Scams', 'Identity Theft', 'UPI Scams'] },
  { id: 'HR', name: 'Haryana', pos: { top: '26%', left: '41%' }, level: 'High', count: '67,100', threats: ['Sextortion', 'Phishing', 'Loan App Fraud'] },
  { id: 'RJ', name: 'Rajasthan', pos: { top: '40%', left: '33%' }, level: 'High', count: '74,200', threats: ['OLX Fraud', 'Sextortion', 'UPI Scams'] },
  { id: 'GJ', name: 'Gujarat', pos: { top: '55%', left: '25%' }, level: 'High', count: '61,800', threats: ['Investment Fraud', 'Phishing', 'Crypto Scams'] },
  { id: 'MH', name: 'Maharashtra', pos: { top: '65%', left: '38%' }, level: 'Critical', count: '135,900', threats: ['Corporate Email Compromise', 'Banking Trojans', 'UPI Scams'] },
  { id: 'TS', name: 'Telangana', pos: { top: '75%', left: '48%' }, level: 'Critical', count: '110,300', threats: ['Part-time Job Scams', 'Crypto Fraud', 'Phishing'] },
  { id: 'KA', name: 'Karnataka', pos: { top: '82%', left: '40%' }, level: 'Critical', count: '128,400', threats: ['Tech Support Scams', 'Crypto Fraud', 'Data Breaches'] },
  { id: 'TN', name: 'Tamil Nadu', pos: { top: '90%', left: '48%' }, level: 'High', count: '82,100', threats: ['Lottery Scams', 'Phishing', 'Loan App Fraud'] },
  { id: 'WB', name: 'West Bengal', pos: { top: '55%', left: '72%' }, level: 'High', count: '78,500', threats: ['Customer Care Fraud', 'Phishing', 'SIM Swap'] },
];

export default function IndiaThreatMap() {
  const [activeState, setActiveState] = useState<string | null>('MH');

  const selected = HIGH_RISK_STATES.find(s => s.id === activeState);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8">
         <div>
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-400 to-orange-400 uppercase tracking-widest">Live Threat Net</h2>
            <p className="text-slate-400 mt-2">Cybercrime density matrix across high-risk Indian zones.</p>
         </div>
         <div className="text-right mt-4 md:mt-0">
            <div className="text-xs text-slate-500 uppercase tracking-wider font-mono">Data Source</div>
            <div className="text-sm font-bold text-slate-300">CERT-In & cybercrime.gov.in</div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 bg-[#050d14] border border-slate-800 rounded-3xl p-8 relative min-h-[600px] overflow-hidden shadow-[inset_0_0_50px_rgba(0,0,0,0.8)]">
            {/* Cyberpunk Map Grid Background */}
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#ff0000 1px, transparent 1px), linear-gradient(90deg, #ff0000 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
            
            <div className="absolute top-4 left-4 flex gap-4 text-xs font-mono">
               <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500/80 rounded border border-red-500 shadow-[0_0_10px_red]"></div> Critical</div>
               <div className="flex items-center gap-2"><div className="w-3 h-3 bg-orange-500/80 rounded border border-orange-500 shadow-[0_0_10px_orange]"></div> High</div>
            </div>

            {/* Simulated Map Nodes */}
            <div className="relative w-full h-[500px] mt-8 mx-auto max-w-lg">
                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" preserveAspectRatio="none">
                   {HIGH_RISK_STATES.map((s1, i) => (
                      HIGH_RISK_STATES.slice(i + 1, i + 3).map((s2) => (
                         <line key={`${s1.id}-${s2.id}`} x1={s1.pos.left} y1={s1.pos.top} x2={s2.pos.left} y2={s2.pos.top} stroke="#ef4444" strokeWidth="1" strokeDasharray="4 4" />
                      ))
                   ))}
                </svg>

                {HIGH_RISK_STATES.map((state) => {
                   const isCritical = state.level === 'Critical';
                   const isActive = activeState === state.id;
                   return (
                      <motion.div 
                         key={state.id}
                         className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
                         style={{ top: state.pos.top, left: state.pos.left }}
                         onClick={() => setActiveState(state.id)}
                         whileHover={{ scale: 1.2 }}
                      >
                         <div className={`relative flex items-center justify-center ${isActive ? 'scale-125' : ''} transition-transform`}>
                            {isCritical && (
                               <span className="absolute animate-ping inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            )}
                            <div className={`w-4 h-4 rounded-full border-2 ${isCritical ? 'bg-red-500 border-red-300 shadow-[0_0_15px_red]' : 'bg-orange-500 border-orange-300 shadow-[0_0_15px_orange]'}`}></div>
                         </div>
                         <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap text-xs font-bold font-mono tracking-wider transition-colors ${isActive ? (isCritical ? 'text-red-400' : 'text-orange-400') : 'text-slate-500'}`}>
                            {state.id}
                         </div>
                      </motion.div>
                   )
                })}
            </div>
         </div>

         <div>
             <AnimatePresence mode="popLayout">
                 {selected && (
                    <motion.div 
                       key={selected.id}
                       initial={{ opacity: 0, x: 20 }}
                       animate={{ opacity: 1, x: 0 }}
                       exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                       className={`bg-[#080d14] border shadow-xl rounded-2xl p-6 ${selected.level === 'Critical' ? 'border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : 'border-orange-500/50 shadow-[0_0_20px_rgba(245,158,11,0.1)]'}`}
                    >
                       <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-4">
                          <div>
                             <h3 className="text-2xl font-bold text-slate-100">{selected.name}</h3>
                             <div className="text-slate-400 text-sm mt-1">Zone Coordinates Active</div>
                          </div>
                          <Network className={`w-8 h-8 ${selected.level === 'Critical' ? 'text-red-500' : 'text-orange-500'}`} />
                       </div>

                       <div className="space-y-6">
                           <div>
                              <div className="text-xs uppercase font-bold text-slate-500 mb-1">Threat Level</div>
                              <div className={`text-xl font-bold uppercase tracking-widest ${selected.level === 'Critical' ? 'text-red-500' : 'text-orange-500'}`}>{selected.level}</div>
                           </div>

                           <div>
                              <div className="text-xs uppercase font-bold text-slate-500 mb-1">Reported Incidents</div>
                              <div className="text-3xl font-mono font-bold text-slate-200">{selected.count}</div>
                           </div>

                           <div>
                              <div className="text-xs uppercase font-bold text-slate-500 mb-3">Top Vulnerabilities</div>
                              <ul className="space-y-2">
                                 {selected.threats.map((threat, i) => (
                                    <li key={i} className={`text-sm p-3 rounded-lg border flex items-center gap-3 ${selected.level === 'Critical' ? 'bg-red-500/10 border-red-500/20 text-red-100' : 'bg-orange-500/10 border-orange-500/20 text-orange-100'}`}>
                                       <AlertCircle className={`w-4 h-4 ${selected.level === 'Critical' ? 'text-red-500' : 'text-orange-500'}`} />
                                       {threat}
                                    </li>
                                 ))}
                              </ul>
                           </div>
                       </div>
                    </motion.div>
                 )}
             </AnimatePresence>

             {!selected && (
                <div className="h-full bg-[#080d14] border border-slate-800 rounded-2xl flex items-center justify-center text-slate-500 p-8 min-h-[400px]">
                   <p>Select a node on the grid for detailed intelligence.</p>
                </div>
             )}
         </div>
      </div>
    </div>
  );
}
