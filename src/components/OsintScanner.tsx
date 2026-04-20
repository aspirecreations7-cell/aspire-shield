import { useState  } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { osintScan } from '../services/geminiService';
import { useScanHistory } from '../hooks/useScanHistory';
import { useToast } from './Toast';
import { Search, Globe, Link as LinkIcon, Database, Eye, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function OsintScanner() {
  const [target, setTarget] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  
  const { addScan } = useScanHistory();
  const { addToast } = useToast();

  const handleScan = async () => {
    if (!target.trim()) {
      addToast("Please enter a target", 'warning');
      return;
    }
    
    setIsScanning(true);
    setReport(null);

    try {
      const res = await osintScan(target);
      setReport(res);
      addScan({
        module: 'OSINT Scanner',
        input_snippet: target,
        risk_score: res.toLowerCase().includes('malicious') || res.toLowerCase().includes('scam') ? 85 : 20,
        classification: 'Intelligence Report'
      });
      addToast("Open Source Intelligence gathering complete", 'success');
    } catch (e: any) {
      addToast(e.message || "Failed to scan target", 'error');
    } finally {
      setIsScanning(false);
    }
  };

  // Simple regex to extract URLs from markdown to display as chips conceptually
  const extractSources = (markdown: string) => {
     const urlRegex = /(https?:\/\/[^\s)]+)/g;
     const matches = markdown.match(urlRegex);
     return matches ? Array.from(new Set(matches)).slice(0, 5) : [];
  };

  const sources = report ? extractSources(report) : [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-4 bg-cyan-500/10 rounded-full border border-cyan-500/20 mb-4 shadow-[0_0_30px_rgba(0,229,255,0.2)]">
           <Eye className="w-10 h-10 text-cyan-400" />
        </div>
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-400 uppercase tracking-widest">OSINT Operations</h2>
        <p className="text-slate-400 mt-2 max-w-lg mx-auto">Open Source Intelligence gathering powered by Google Search grounding.</p>
      </div>

      <div className="bg-[#080d14] border border-slate-800 rounded-2xl p-2 flex gap-2 shadow-2xl focus-within:border-cyan-500/50 transition-colors">
         <div className="bg-[#050d14] border border-slate-800 rounded-xl px-4 flex items-center text-slate-400">
            Target
         </div>
         <input 
            type="text" 
            value={target}
            onChange={e => setTarget(e.target.value)}
            className="flex-1 bg-transparent border-none py-4 px-2 text-slate-200 outline-none font-mono text-lg"
            placeholder="Domain / IP Address / Phone Number"
            onKeyDown={e => e.key === 'Enter' && handleScan()}
         />
         <button
           onClick={handleScan}
           disabled={isScanning || !target}
           className="px-8 bg-cyan-600 hover:bg-cyan-500 text-[#080d14] rounded-xl font-bold tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
         >
           {isScanning ? (
              <><span className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#080d14] border-t-2"></span> RECON...</>
           ) : <><Search className="w-5 h-5"/> INITIATE</>}
         </button>
      </div>

      <AnimatePresence mode="wait">
        {isScanning ? (
           <motion.div key="scanning" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="bg-[#080d14] border border-cyan-500/30 rounded-2xl p-12 text-center shadow-[0_0_40px_rgba(0,229,255,0.1)]">
              <div className="flex justify-center gap-4 mb-6">
                 <motion.div animate={{ rotateY: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                    <Globe className="w-12 h-12 text-cyan-400" />
                 </motion.div>
                 <motion.div animate={{ rotateY: -360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                    <Database className="w-12 h-12 text-indigo-400" />
                 </motion.div>
              </div>
              <h3 className="text-xl font-bold text-slate-200 mb-2">Compiling Intelligence Portfolio</h3>
              <p className="text-cyan-400 font-mono text-sm max-w-sm mx-auto">Querying Google Search surfaces, correlating threat indicators, and mapping footprints...</p>
           </motion.div>
        ) : report ? (
           <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#080d14] border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-slate-900 to-[#080d14] border-b border-slate-800 p-6 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                     <div className="p-2 bg-cyan-500/10 rounded-lg">
                        <FileText className="w-6 h-6 text-cyan-400" />
                     </div>
                     <div>
                        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Report for</div>
                        <div className="text-slate-200 font-mono font-bold text-lg">{target}</div>
                     </div>
                  </div>
                  <div className="text-xs text-slate-500 font-mono hidden sm:block">
                     CLASS: UNCLASSIFIED // REL TO OSINT
                  </div>
              </div>
              
              <div className="p-8">
                 {sources.length > 0 && (
                    <div className="mb-8 p-4 bg-slate-900/50 border border-slate-800 rounded-xl">
                       <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2"><LinkIcon className="w-4 h-4"/> Primary Grounding Sources</h4>
                       <div className="flex flex-wrap gap-2">
                          {sources.map((src, i) => (
                             <a key={i} href={src} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-[#050d14] border border-cyan-900 hover:border-cyan-500 text-cyan-400 text-xs rounded-full flex items-center gap-1 transition-colors max-w-[250px] truncate">
                                {new URL(src).hostname}
                             </a>
                          ))}
                       </div>
                    </div>
                 )}

                 <div className="prose prose-invert prose-cyan max-w-none prose-p:text-slate-300 prose-headings:text-slate-100 prose-a:text-cyan-400 text-sm md:text-base leading-relaxed">
                    <ReactMarkdown>{report}</ReactMarkdown>
                 </div>
              </div>
           </motion.div>
        ) : (
           <motion.div key="empty" className="h-64 flex flex-col items-center justify-center opacity-30">
              <Search className="w-16 h-16 mb-4" />
              <p>Awaiting Target Profile</p>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
