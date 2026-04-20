import { useState  } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from './Toast';
import { Flag, FileSpreadsheet, ExternalLink, ShieldCheck, ChevronRight } from 'lucide-react';

export default function ReportScam() {
  const [formData, setFormData] = useState({
    type: 'Financial',
    description: '',
    platform: 'WhatsApp',
    amount: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportId, setReportId] = useState<string | null>(null);

  const { addToast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description) {
      addToast("Please provide a description", 'warning');
      return;
    }
    
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setReportId(`AS-2026-${Math.floor(100000 + Math.random() * 900000)}`);
      addToast("Incident report generated accurately.", 'success');
    }, 1500);
  };

  const handleDownloadReport = () => {
     const data = `ASPIRE SHIELD INCIDENT REPORT\nID: ${reportId}\nDate: ${new Date().toISOString()}\n\nType: ${formData.type}\nPlatform: ${formData.platform}\nAmount Lost: ${formData.amount || 'N/A'}\n\nDescription:\n${formData.description}\n\nThis report is automatically formatted for submission to cybercrime authorities.`;
     const blob = new Blob([data], { type: 'text/plain' });
     const url = URL.createObjectURL(blob);
     const a = document.createElement('a');
     a.href = url;
     a.download = `${reportId}_incident_report.txt`;
     a.click();
     URL.revokeObjectURL(url);
  };

  const externalLinks = [
     { title: 'National Cyber Crime Portal', url: 'https://cybercrime.gov.in', desc: 'File a formal complaint centrally' },
     { title: 'CERT-In Incident Report', url: 'https://www.cert-in.org.in/', desc: 'Report technical cybersecurity incidents' },
     { title: 'Helpline 1930', url: 'tel:1930', desc: 'Dial directly for immediate financial fraud blocking' }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-4 bg-red-500/10 rounded-full border border-red-500/20 mb-4 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
           <Flag className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-400 to-rose-400 uppercase tracking-widest">Report Incident</h2>
        <p className="text-slate-400 mt-2 max-w-lg mx-auto">Generate a formatted report and connect with official Indian cyber authorities immediately.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
               {!reportId ? (
                  <motion.div key="form" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                     <form onSubmit={handleSubmit} className="bg-[#080d14] border border-slate-800 rounded-2xl p-8 shadow-xl space-y-6 focus-within:border-slate-600 transition-colors">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div>
                              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Scam Category</label>
                              <select 
                                value={formData.type}
                                onChange={e => setFormData({...formData, type: e.target.value})}
                                className="w-full bg-[#050d14] border border-slate-700 rounded-xl p-3 text-slate-200 outline-none focus:border-red-500 transition-colors"
                              >
                                 <option>Financial / UPI Fraud</option>
                                 <option>Social Media Extortion</option>
                                 <option>Job / Task Scam</option>
                                 <option>Identity Theft</option>
                                 <option>Malware / Ransomware</option>
                                 <option>Other</option>
                              </select>
                           </div>
                           <div>
                              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Platform Used</label>
                              <select 
                                value={formData.platform}
                                onChange={e => setFormData({...formData, platform: e.target.value})}
                                className="w-full bg-[#050d14] border border-slate-700 rounded-xl p-3 text-slate-200 outline-none focus:border-red-500 transition-colors"
                              >
                                 <option>WhatsApp</option>
                                 <option>SMS</option>
                                 <option>Phone Call</option>
                                 <option>Email</option>
                                 <option>Instagram / Facebook</option>
                                 <option>Telegram</option>
                                 <option>Dating App</option>
                                 <option>Unknown</option>
                              </select>
                           </div>
                        </div>

                        <div>
                           <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Estimated Amount Lost (₹) - Optional</label>
                           <input 
                              type="number"
                              value={formData.amount}
                              onChange={e => setFormData({...formData, amount: e.target.value})}
                              placeholder="e.g. 50000"
                              className="w-full bg-[#050d14] border border-slate-700 rounded-xl p-3 text-slate-200 outline-none focus:border-red-500 transition-colors font-mono"
                           />
                        </div>

                        <div>
                           <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Incident Description</label>
                           <textarea 
                              value={formData.description}
                              onChange={e => setFormData({...formData, description: e.target.value})}
                              placeholder="Describe exactly how the incident occurred..."
                              className="w-full h-32 bg-[#050d14] border border-slate-700 rounded-xl p-4 text-slate-200 outline-none focus:border-red-500 transition-colors resize-none"
                           />
                        </div>

                        <button
                           type="submit"
                           disabled={isSubmitting}
                           className="w-full py-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-xl font-bold tracking-widest transition-all shadow-[0_0_20px_rgba(239,68,68,0.2)] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 uppercase"
                        >
                           {isSubmitting ? (
                              <><span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white border-t-2"></span> Generating Report...</>
                           ) : "Generate Official Report File"}
                        </button>
                     </form>
                  </motion.div>
               ) : (
                  <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#080d14] border border-emerald-500/50 rounded-2xl p-10 text-center shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                     <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/50">
                        <ShieldCheck className="w-10 h-10 text-emerald-500" />
                     </div>
                     <h3 className="text-2xl font-bold text-slate-100 mb-2">Report Case Generated</h3>
                     <p className="text-slate-400 mb-6">Your formatted incident report is ready to be submitted to the authorities.</p>
                     
                     <div className="bg-[#050d14] border border-slate-800 rounded-xl p-4 inline-block mb-8 min-w-[250px]">
                        <div className="text-xs uppercase text-slate-500 font-bold mb-1">Incident Tracking ID</div>
                        <div className="text-2xl font-mono text-cyan-400 font-bold">{reportId}</div>
                     </div>

                     <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button onClick={handleDownloadReport} className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2">
                           <FileSpreadsheet className="w-5 h-5" /> Download Report
                        </button>
                        <button onClick={() => setReportId(null)} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition-all">
                           Create New Report
                        </button>
                     </div>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>

         <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-200 uppercase tracking-wider mb-2">Official Channels</h3>
            {externalLinks.map((link, i) => (
               <a 
                 key={i} 
                 href={link.url} 
                 target={link.url.startsWith('http') ? '_blank' : '_self'} 
                 rel="noopener noreferrer"
                 className="block bg-[#080d14] border border-slate-800 hover:border-cyan-500/50 p-5 rounded-2xl transition-all group hover:shadow-[0_0_15px_rgba(0,229,255,0.1)]"
               >
                  <div className="flex justify-between items-start mb-2">
                     <div className="font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">{link.title}</div>
                     <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                  </div>
                  <div className="text-sm text-slate-400 leading-relaxed">{link.desc}</div>
                  <div className="mt-3 text-xs font-bold text-cyan-500 uppercase tracking-wider flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-10px] group-hover:translate-x-0">
                     Access Portal <ChevronRight className="w-3 h-3" />
                  </div>
               </a>
            ))}
         </div>
      </div>
    </div>
  );
}
