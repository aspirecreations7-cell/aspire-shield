import { useState  } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { scanWhatsApp } from '../services/geminiService';
import { useScanHistory } from '../hooks/useScanHistory';
import { useToast } from './Toast';
import { ShieldCheck, AlertTriangle, Send, Share2, Info } from 'lucide-react';
import { RiskGauge } from './RiskGauge';

export default function WhatsAppScanner() {
  const [message, setMessage] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { addScan } = useScanHistory();
  const { addToast } = useToast();

  const handleScan = async () => {
    if (!message.trim()) {
      addToast("Please paste a message first", 'warning');
      return;
    }

    setIsScanning(true);
    setResult(null);

    try {
      const res = await scanWhatsApp(message);
      setResult(res);
      addScan({
        module: 'WhatsApp Scanner',
        input_snippet: message.substring(0, 50) + '...',
        risk_score: res.risk_score,
        classification: res.verdict
      });
      addToast("Verified successfully", 'success');
    } catch (e: any) {
      addToast(e.message || "Failed to scan message", 'error');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 inline-block mb-2">WhatsApp Forward Scanner</h2>
        <p className="text-slate-400 text-sm">Verify suspicious forwards before you share them with family.</p>
      </div>

      <div className="bg-[#080d14] border border-slate-800 rounded-2xl shadow-lg overflow-hidden flex flex-col md:flex-row">
        {/* Input Area */}
        <div className="flex-1 p-6 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-900/30">
           <label className="block text-sm font-bold text-slate-400 mb-3 uppercase tracking-wider">Paste Message</label>
           <textarea
             className="w-full h-64 bg-[#050d14] border border-slate-700/50 rounded-xl p-4 text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none resize-none"
             placeholder="e.g. 'Jio is giving free 50GB data to everyone! Click here to claim...'"
             value={message}
             onChange={e => setMessage(e.target.value)}
           />
           <button
             onClick={handleScan}
             disabled={isScanning || !message.trim()}
             className="w-full mt-4 py-3 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white rounded-xl font-bold tracking-wide transition-all shadow-lg shadow-emerald-900/30 disabled:opacity-50 flex items-center justify-center gap-2"
           >
             {isScanning ? (
                <><span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white border-t-2"></span> INVESTIGATING MESSAGE</>
             ) : (
                <><Send className="w-5 h-5 ml-1" /> VERIFY FORWARD</>
             )}
           </button>
        </div>

        {/* Result Area */}
        <div className="flex-1 bg-[#050d14] relative overflow-hidden flex items-center justify-center min-h-[400px]">
          <AnimatePresence mode="wait">
            {result ? (
               <motion.div 
                 key="result"
                 initial={{ opacity: 0, scale: 0.9 }}
                 animate={{ opacity: 1, scale: 1 }}
                 className="p-6 w-full h-full flex flex-col"
               >
                 <div className={`p-4 rounded-xl border flex items-center justify-between mb-6 shadow-lg ${result.safe_to_share ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                    <div className="flex items-center gap-3">
                       {result.safe_to_share ? <ShieldCheck className="w-8 h-8 text-emerald-500" /> : <AlertTriangle className="w-8 h-8 text-red-500" />}
                       <div>
                          <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Verdict</div>
                          <div className={`text-xl font-bold ${result.safe_to_share ? 'text-emerald-400' : 'text-red-400'}`}>{result.verdict}</div>
                       </div>
                    </div>
                    <RiskGauge score={result.risk_score} />
                 </div>

                 <div className="space-y-4 flex-1">
                    <div>
                       <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Fact Check Note</h4>
                       <p className="text-sm text-slate-300 bg-slate-900/50 p-3 rounded-lg border border-slate-800">{result.fact_check_notes}</p>
                    </div>

                    {!result.safe_to_share && result.red_flags && result.red_flags.length > 0 && (
                       <div>
                          <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2">Identified Red Flags</h4>
                          <ul className="space-y-2">
                            {result.red_flags.map((flag: string, i: number) => (
                               <li key={i} className="flex gap-2 items-start text-xs text-slate-300">
                                 <span className="text-red-500 font-bold mt-0.5">•</span> {flag}
                               </li>
                            ))}
                          </ul>
                       </div>
                    )}
                 </div>

                 <div className="mt-6 pt-4 border-t border-slate-800">
                     <div className="flex items-start gap-3 bg-indigo-500/10 border border-indigo-500/20 p-3 rounded-xl">
                        <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                        <div>
                           <div className="text-sm font-bold text-indigo-300">Protect Your Contacts</div>
                           <div className="text-xs text-indigo-200/70 mt-1">
                               {result.safe_to_share ? 'This message appears safe to forward.' : 'Screenshot this verdict and send it back to the sender to break the chain of misinformation!'}
                           </div>
                        </div>
                     </div>
                 </div>
               </motion.div>
            ) : (
               <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center p-8 text-slate-500 opacity-60">
                 <Share2 className="w-16 h-16 mb-4" />
                 <p className="text-center text-sm max-w-[200px]">Paste a forwarded message to run a fact-check and risk analysis.</p>
               </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
