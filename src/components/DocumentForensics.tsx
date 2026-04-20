import { useState, useRef } from 'react';
import type { DragEvent } from 'react';
import { motion } from 'framer-motion';
import { analyzeDocument } from '../services/geminiService';
import { useScanHistory } from '../hooks/useScanHistory';
import { useToast } from './Toast';
import { UploadCloud, FileText, ShieldCheck, AlertTriangle, File, CheckCircle2 } from 'lucide-react';

export default function DocumentForensics() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { addScan } = useScanHistory();
  const { addToast } = useToast();

  const steps = [
    "Reading File Structure...",
    "Checking Digital Signatures...",
    "AI Forensic Verification...",
    "Cross-referencing Threat Intel...",
    "Finalizing Report..."
  ];

  const handleFileSelect = (selectedFile: File | undefined) => {
    if (!selectedFile) return;
    if (selectedFile.size > 10 * 1024 * 1024) {
      addToast("File too large (max 10MB)", 'error');
      return;
    }
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(selectedFile.type)) {
      addToast("Only PDF and standard images are supported", 'error');
      return;
    }
    setFile(selectedFile);
    setResult(null);

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(selectedFile);
  };

  const onDragOver = (e: DragEvent) => { e.preventDefault(); };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const runScan = async () => {
    if (!preview || !file) return;
    setIsScanning(true);
    setResult(null);
    setScanStep(0);

    const stepInterval = setInterval(() => {
       setScanStep(prev => Math.min(prev + 1, steps.length - 1));
    }, 1500);

    try {
      const res = await analyzeDocument(preview, file.type, query);
      clearInterval(stepInterval);
      setScanStep(steps.length - 1);
      
      setTimeout(() => {
        setResult(res);
        setIsScanning(false);
        addScan({
          module: 'Doc Forensics',
          input_snippet: file.name,
          risk_score: res.confidence,
          classification: res.is_suspicious ? 'Suspicious' : 'Verified Safe'
        });
        addToast("Forensic scan complete", 'success');
      }, 500);

    } catch (e: any) {
      clearInterval(stepInterval);
      setIsScanning(false);
      addToast(e.message || "Failed to analyze document", 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
       <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.2)] text-indigo-400">
             <FileText className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-fuchsia-400">Document Forensics</h2>
            <p className="text-slate-400 text-sm">Analyze PDFs and receipts to detect tampering or forgery.</p>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
             <div 
               className={`border-2 border-dashed rounded-2xl p-8 transition-colors flex flex-col items-center justify-center text-center cursor-pointer min-h-[300px] ${file ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-700 hover:border-slate-500 bg-[#080d14]'}`}
               onDragOver={onDragOver}
               onDrop={onDrop}
               onClick={() => !file && fileInputRef.current?.click()}
             >
               <input type="file" ref={fileInputRef} className="hidden" accept="image/*,application/pdf" onChange={e => handleFileSelect(e.target.files?.[0])} />
               
               {file ? (
                  <div className="w-full relative group">
                     {file.type === 'application/pdf' ? (
                       <object data={preview || ''} type="application/pdf" className="w-full h-64 rounded-lg border border-slate-700 bg-white" />
                     ) : (
                       <img src={preview || ''} alt="Preview" className="w-full h-64 object-contain rounded-lg border border-slate-700 bg-black/50" />
                     )}
                     <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg backdrop-blur-sm">
                        <button onClick={(e) => { e.stopPropagation(); setFile(null); setPreview(null); setResult(null); }} className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold">Remove File</button>
                     </div>
                     <div className="mt-3 flex items-center justify-center gap-2 text-indigo-400 font-mono text-sm">
                        <File className="w-4 h-4" /> {file.name}
                     </div>
                  </div>
               ) : (
                  <div className="space-y-4">
                     <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto shadow-inner text-slate-500">
                        <UploadCloud className="w-10 h-10" />
                     </div>
                     <div>
                        <div className="font-bold text-slate-200">Drag & Drop file to upload</div>
                        <div className="text-sm text-slate-500 mt-1">Supports PDF, JPG, PNG (Max 10MB)</div>
                     </div>
                     <button className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors font-medium text-sm">Browse Files</button>
                  </div>
               )}
             </div>

             <div className="bg-[#080d14] border border-slate-800 p-4 rounded-xl shadow-lg">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Context / Query (Optional)</label>
                <input 
                  type="text" 
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  className="w-full bg-[#050d14] border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
                  placeholder="e.g. 'Is the signature on page 2 authentic?'"
                />
             </div>

             <button
                 onClick={runScan}
                 disabled={isScanning || !file}
                 className="w-full py-4 bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 text-white rounded-xl font-bold tracking-widest disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-900/30 uppercase"
               >
                 START FORENSIC SCAN
             </button>
          </div>

          <div className="h-full min-h-[400px]">
             {isScanning ? (
                <div className="h-full bg-[#080d14] border border-indigo-500/30 rounded-2xl p-8 flex flex-col items-center justify-center relative shadow-[0_0_30px_rgba(99,102,241,0.1)]">
                   <div className="relative w-32 h-32 mb-8">
                      <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                      <div className="absolute inset-0 border-4 border-fuchsia-500 rounded-full border-b-transparent animate-[spin_2s_reverse_infinite] scale-110 opacity-50"></div>
                      <FileText className="absolute inset-0 m-auto w-10 h-10 text-indigo-400 animate-pulse" />
                   </div>
                   <div className="text-lg font-mono text-indigo-300 h-8 font-bold">{steps[scanStep]}</div>
                   <div className="w-64 bg-slate-800 h-1.5 rounded-full mt-4 overflow-hidden">
                       <motion.div className="bg-gradient-to-r from-indigo-500 to-fuchsia-500 h-full" animate={{ width: `${((scanStep + 1) / steps.length) * 100}%` }} transition={{ duration: 0.5 }} />
                   </div>
                </div>
             ) : result ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={`h-full bg-[#080d14] border rounded-2xl p-8 shadow-lg ${result.is_suspicious ? 'border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : 'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]'}`}>
                   <div className="flex flex-col items-center justify-center text-center mb-8 border-b border-slate-800 pb-8">
                       {result.is_suspicious ? (
                          <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-4 border border-red-500/50">
                             <AlertTriangle className="w-10 h-10 text-red-500" />
                          </div>
                       ) : (
                          <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4 border border-emerald-500/50">
                             <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                          </div>
                       )}
                       <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Conclusion</div>
                       <div className={`text-2xl font-bold ${result.is_suspicious ? 'text-red-400' : 'text-emerald-400'}`}>
                          {result.is_suspicious ? 'Document is Suspicious' : 'Document Verified Safe'}
                       </div>
                       <div className="text-slate-500 mt-2 text-sm font-mono">Confidence Level: {result.confidence}%</div>
                   </div>

                   <div className="space-y-6">
                      <div>
                         <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-3">Forensic Findings</h4>
                         {result.findings && result.findings.length > 0 ? (
                            <ul className="space-y-3">
                              {result.findings.map((f: string, i: number) => (
                                 <li key={i} className="flex gap-3 bg-slate-900/50 p-3 rounded-lg border border-slate-800/80 items-start">
                                    <div className="mt-1 flex-shrink-0">
                                      {result.is_suspicious ? <AlertTriangle className="w-4 h-4 text-orange-400" /> : <ShieldCheck className="w-4 h-4 text-emerald-400" />}
                                    </div>
                                    <span className="text-slate-300 text-sm leading-relaxed">{f}</span>
                                 </li>
                              ))}
                            </ul>
                         ) : (
                            <div className="text-slate-500 italic">No specific anomalies detected.</div>
                         )}
                      </div>

                      <div className="bg-[#050d14] border border-slate-700/50 p-4 rounded-xl">
                         <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Recommended Action</h4>
                         <p className="text-slate-200 text-sm">{result.recommendation}</p>
                      </div>
                   </div>
                </motion.div>
             ) : (
                <div className="h-full flex flex-col items-center justify-center border border-slate-800 border-dashed rounded-2xl text-slate-500 bg-[#080d14]/50">
                 <ShieldCheck className="w-16 h-16 mb-4 opacity-20" />
                 <p className="text-lg">Upload document and run scan</p>
                 <p className="text-sm mt-2 opacity-60 flex flex-col gap-1 items-center">
                    <span>Extracts hidden metadata</span>
                    <span>Analyzes font signatures</span>
                    <span>Validates timestamps</span>
                 </p>
               </div>
             )}
          </div>
       </div>
    </div>
  );
}
