import { useState, useRef  } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeRisk } from '../services/geminiService';
import { useScanHistory } from '../hooks/useScanHistory';
import { useToast } from './Toast';
import { RiskGauge } from './RiskGauge';
import { AlertTriangle, ShieldCheck, Upload, X } from 'lucide-react';
import type { RiskAssessment } from '../types';

export default function Analyzer() {
  const [mode, setMode] = useState('GENERAL');
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<RiskAssessment | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { addScan } = useScanHistory();
  const { addToast } = useToast();

  const modes = ['GENERAL', 'OTP', 'EMAIL', 'NETWORK', 'DEVICE', 'QR'];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        addToast("Image too large (max 5MB)", 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScan = async () => {
    if (!input.trim() && !image) {
      addToast("Please provide text or an image to analyze", 'warning');
      return;
    }
    
    setIsScanning(true);
    setResult(null);

    try {
      const res = await analyzeRisk(input || "Analyze this image", image || undefined, mode);
      setResult(res);
      addScan({
        module: `Analyzer (${mode})`,
        input_snippet: input ? input.substring(0, 50) + '...' : 'Image analysis',
        risk_score: res.risk_score,
        classification: res.classification
      });
      addToast("Analysis complete", 'success');
    } catch (e: any) {
      addToast(e.message || "Failed to analyze", 'error');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-400">Threat Analyzer</h2>
      
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {modes.map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${mode === m ? 'bg-cyan-500 text-[#080d14]' : 'bg-[#080d14] text-slate-400 border border-slate-800 hover:border-cyan-500/50'}`}
          >
            {m === 'OTP' ? 'OTP-SMS' : m}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-[#080d14] border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col min-h-[300px]">
            <textarea
              className="w-full flex-1 bg-transparent border-0 outline-none resize-none text-slate-200 placeholder:text-slate-600 focus:ring-0"
              placeholder={`Paste ${mode.toLowerCase()} content here...`}
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            {image && (
              <div className="relative mt-4 self-start">
                 <img src={image} alt="Upload preview" className="h-32 rounded-lg border border-slate-700 object-cover" />
                 <button onClick={() => setImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg shadow-black/50 hover:bg-red-400"><X className="w-4 h-4" /></button>
              </div>
            )}
            <div className="border-t border-slate-800 mt-4 pt-4 flex justify-between items-center">
               <div className="flex gap-2">
                 <button onClick={() => fileInputRef.current?.click()} className="text-slate-400 hover:text-cyan-400 transition-colors p-2" title="Upload Image">
                   <Upload className="w-5 h-5" />
                   <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                 </button>
               </div>
               <button
                 onClick={handleScan}
                 disabled={isScanning || (!input.trim() && !image)}
                 className="bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white px-6 py-2 rounded-lg font-bold tracking-wide disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all shadow-lg shadow-cyan-900/30"
               >
                 {isScanning ? (
                    <><span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white border-t-2"></span> ANALYZING</>
                 ) : 'START SCAN'}
               </button>
            </div>
          </div>
          
          <AnimatePresence>
            {isScanning && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="bg-[#080d14] border border-cyan-800/30 p-4 rounded-xl shadow-[0_0_20px_rgba(0,229,255,0.1)]">
                    <div className="flex justify-between text-xs text-cyan-400 mb-2 font-mono uppercase">
                        <span>AI Engine Processing</span>
                        <span className="animate-pulse">Loading...</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden">
                        <motion.div className="bg-cyan-500 h-1" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 4, ease: "linear" }} />
                    </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="h-full">
          {result ? (
             <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className={`h-full bg-[#080d14] border rounded-xl p-6 shadow-lg relative overflow-hidden ${result.trust_level === 'Critical' ? 'border-red-500/50' : result.trust_level === 'Low' ? 'border-orange-500/50' : 'border-emerald-500/50'}`}>
                {/* Background ambient glow based on result */}
                <div className={`absolute top-0 right-0 w-64 h-64 blur-[100px] rounded-full pointer-events-none opacity-20 transform translate-x-1/2 -translate-y-1/2 ${result.trust_level === 'Critical' ? 'bg-red-500' : result.trust_level === 'Low' ? 'bg-orange-500' : 'bg-emerald-500'}`}></div>
                
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6 pb-6 border-b border-slate-800 relative z-10">
                    <div className="flex items-center gap-4">
                       <RiskGauge score={result.risk_score} />
                       <div>
                         <div className="text-sm text-slate-400 uppercase font-bold tracking-wider mb-1">Trust Level</div>
                         <div className={`px-3 py-1 inline-block rounded font-bold ${result.trust_level === 'Critical' || result.trust_level === 'Low' ? 'bg-red-500/20 text-red-500 border border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.3)]' : result.trust_level === 'Medium' ? 'bg-orange-500/20 text-orange-500 border border-orange-500/50 shadow-[0_0_10px_rgba(245,158,11,0.3)]' : 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]'}`}>
                            {result.trust_level}
                         </div>
                       </div>
                    </div>
                    <div className="text-right flex-1 w-full max-w-full">
                       <div className="text-sm text-slate-400 uppercase font-bold tracking-wider mb-1">Classification</div>
                       <div className="text-xl font-bold text-slate-100 truncate break-words whitespace-normal">{result.classification}</div>
                    </div>
                </div>
                
                <div className="space-y-6 relative z-10">
                    <div>
                       <h3 className="text-sm font-bold text-cyan-400 mb-2 uppercase tracking-wide">Reasoning</h3>
                       <p className="text-slate-300 leading-relaxed bg-slate-900/50 p-4 rounded-lg border border-slate-800/80">{result.reasoning_summary}</p>
                    </div>
                    
                    {result.key_risk_indicators && result.key_risk_indicators.length > 0 && (
                        <div>
                         <h3 className="text-sm font-bold text-red-400 mb-2 uppercase tracking-wide flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Risk Indicators</h3>
                         <ul className="space-y-2">
                             {result.key_risk_indicators.map((indicator: string, idx: number) => (
                                 <li key={idx} className="flex gap-2 items-start text-slate-300">
                                     <span className="text-red-500 font-bold mt-0.5">•</span>
                                     <span>{indicator}</span>
                                 </li>
                             ))}
                         </ul>
                      </div>
                    )}
                    
                    <div>
                       <h3 className="text-sm font-bold text-emerald-400 mb-2 uppercase tracking-wide flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Recommendation</h3>
                       <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-lg text-emerald-200">
                          {result.safety_recommendation}
                       </div>
                    </div>
                </div>
             </motion.div>
          ) : (
             <div className="h-full min-h-[400px] flex flex-col items-center justify-center border border-slate-800 border-dashed rounded-xl text-slate-500 bg-[#080d14]/50">
                 <ShieldCheck className="w-16 h-16 mb-4 opacity-20" />
                 <p className="text-lg">Submit details for AI analysis</p>
                 <p className="text-sm mt-2 opacity-60">Result will appear here</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
