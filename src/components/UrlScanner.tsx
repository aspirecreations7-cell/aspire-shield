import { useState  } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { scanUrl } from '../services/geminiService';
import { useScanHistory } from '../hooks/useScanHistory';
import { useToast } from './Toast';
import { Search, Terminal, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { RiskGauge } from './RiskGauge';

export default function UrlScanner() {
  const [url, setUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState<any>(null);
  
  const { addScan } = useScanHistory();
  const { addToast } = useToast();

  const terminalSteps = [
    "Resolving DNS...",
    "Checking SSL certificate...",
    "Scanning redirect chain...",
    "Analyzing page content...",
    "Checking threat databases...",
    "Generating report..."
  ];

  const handleScan = async () => {
    if (!url.trim()) {
      addToast("Please enter a URL to scan", 'warning');
      return;
    }
    
    // Auto-fix URL structure casually for the UI
    let formatUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
       formatUrl = 'https://' + url;
       setUrl(formatUrl);
    }
    
    setIsScanning(true);
    setResult(null);
    setScanStep(0);

    const stepInterval = setInterval(() => {
       setScanStep(prev => {
          if (prev < terminalSteps.length - 1) return prev + 1;
          return prev;
       });
    }, 1000);

    try {
      const res = await scanUrl(formatUrl);
      clearInterval(stepInterval);
      setScanStep(terminalSteps.length - 1);
      
      setTimeout(() => {
        setResult(res);
        setIsScanning(false);
        addScan({
          module: 'URL Scanner',
          input_snippet: formatUrl,
          risk_score: res.risk_score,
          classification: res.verdict
        });
        addToast("URL Scan Complete", 'success');
      }, 800);
    } catch (e: any) {
      clearInterval(stepInterval);
      setIsScanning(false);
      addToast(e.message || "Failed to scan URL", 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col items-center justify-center mb-8">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 to-cyan-400 mb-2">Deep URL Scanner</h2>
        <p className="text-slate-400 text-sm max-w-lg text-center">Enter any suspicious link to scan for phishing, malware, or redirect chains without opening it.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
         <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input 
               type="text" 
               value={url}
               onChange={e => setUrl(e.target.value)}
               className="w-full bg-[#080d14] border border-slate-700 rounded-xl py-4 pl-12 pr-4 text-slate-200 outline-none focus:border-fuchsia-500 transition-colors shadow-lg"
               placeholder="e.g. https://suspicious-link.com/login"
               onKeyDown={e => e.key === 'Enter' && handleScan()}
            />
         </div>
         <button
           onClick={handleScan}
           disabled={isScanning || !url}
           className="py-4 px-8 bg-gradient-to-r from-fuchsia-600 to-cyan-600 hover:from-fuchsia-500 hover:to-cyan-500 text-white rounded-xl font-bold tracking-widest transition-all shadow-lg shadow-fuchsia-900/30 disabled:opacity-50 disabled:cursor-not-allowed uppercase"
         >
           {isScanning ? "Scanning..." : "Execute Scan"}
         </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {/* Terminal Log Window */}
         <div className="bg-[#050d14] border border-slate-800 rounded-2xl overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] h-[400px] flex flex-col">
            <div className="bg-[#080d14] border-b border-slate-800 p-3 flex gap-2 items-center">
               <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
               </div>
               <div className="flex-1 text-center font-mono text-xs text-slate-500 uppercase flex justify-center items-center gap-2">
                  <Terminal className="w-4 h-4" /> root@aspire-shield:~
               </div>
            </div>
            <div className="p-4 font-mono text-sm flex-1 overflow-y-auto">
               <div className="text-cyan-500 mb-2">$ ./scan_url.sh {url || "..."}</div>
               {isScanning ? (
                  <div className="space-y-1">
                     {terminalSteps.slice(0, scanStep + 1).map((step, i) => (
                        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-slate-300">
                           <span className="text-emerald-500">✓</span> {step}
                        </motion.div>
                     ))}
                     {scanStep < terminalSteps.length - 1 && (
                        <div className="text-slate-500 animate-pulse mt-2">Processing...</div>
                     )}
                  </div>
               ) : result ? (
                  <div className="space-y-1">
                      {terminalSteps.map((step, i) => (
                        <div key={i} className="flex items-center gap-2 text-slate-300">
                           <span className="text-emerald-500">✓</span> {step}
                        </div>
                     ))}
                     <div className="mt-4 text-fuchsia-400 font-bold">» Scan completed. Generating AI summary...</div>
                  </div>
               ) : (
                  <div className="text-slate-600 italic">Waiting to initiate scan sequence...</div>
               )}
            </div>
         </div>

         {/* Result Window */}
         <div className="relative">
            <AnimatePresence mode="wait">
               {isScanning ? (
                  <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-500 bg-[#080d14]/50">
                     <ShieldAlert className="w-16 h-16 animate-pulse mb-4 text-cyan-900" />
                     Waiting for AI verification...
                  </motion.div>
               ) : result ? (
                  <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={`h-full bg-[#080d14] border rounded-2xl p-6 shadow-xl ${!result.is_safe ? 'border-red-500/50' : 'border-emerald-500/50'}`}>
                     <div className="flex border-b border-slate-800 pb-6 mb-6 gap-6 items-center">
                        <RiskGauge score={result.risk_score} />
                        <div className="flex flex-col">
                           <div className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1">Status</div>
                           <div className={`flex items-center gap-2 text-xl font-bold ${!result.is_safe ? 'text-red-500' : 'text-emerald-500'}`}>
                              {!result.is_safe ? <AlertTriangle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
                              {!result.is_safe ? 'Malicious / Unsafe' : 'Secure Link'}
                           </div>
                        </div>
                     </div>
                     
                     <div className="space-y-6">
                        <div>
                           <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Verdict Details</div>
                           <p className="text-slate-200 bg-slate-900/50 border border-slate-800 p-4 rounded-xl text-sm leading-relaxed">{result.verdict}</p>
                        </div>
                        
                        {!result.is_safe && result.threats && result.threats.length > 0 && (
                           <div>
                              <div className="text-xs font-bold text-red-500 uppercase tracking-wider mb-2 flex items-center gap-1"><ShieldAlert className="w-4 h-4"/> Detected Threats</div>
                              <div className="flex flex-wrap gap-2">
                                 {result.threats.map((t: string, i: number) => (
                                    <span key={i} className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-full">{t}</span>
                                 ))}
                              </div>
                           </div>
                        )}

                        <div className={`p-4 rounded-xl border ${!result.is_safe ? 'bg-red-500/10 border-red-500/30' : 'bg-emerald-500/10 border-emerald-500/30'}`}>
                           <div className="text-xs font-bold uppercase tracking-wider mb-1 text-slate-400">Recommendation</div>
                           <p className={`text-sm ${!result.is_safe ? 'text-red-200' : 'text-emerald-200'}`}>{result.recommendation}</p>
                        </div>
                     </div>
                  </motion.div>
               ) : (
                  <motion.div key="empty" className="h-full border border-dashed border-slate-800 rounded-2xl flex items-center justify-center text-slate-500 bg-[#080d14]/50 p-8 min-h-[400px]">
                     <div className="text-center">
                        <Terminal className="w-12 h-12 mb-4 mx-auto opacity-20" />
                        <p>No active scan</p>
                     </div>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>
      </div>
    </div>
  );
}
