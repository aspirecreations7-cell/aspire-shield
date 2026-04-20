import { useState  } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { analyzePayment } from '../services/geminiService';
import { useScanHistory } from '../hooks/useScanHistory';
import { useToast } from './Toast';
import { Shield, ShieldAlert, CheckCircle2, IndianRupee, HandIcon, Search } from 'lucide-react';
import { RiskGauge } from './RiskGauge';

export default function PaymentAnalyzer() {
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [context, setContext] = useState('Unknown');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<any>(null);
  
  const { addScan } = useScanHistory();
  const { addToast } = useToast();

  const handleScan = async () => {
    if (!amount.trim() || !recipient.trim()) {
      addToast("Amount and Recipient UPI are required", 'warning');
      return;
    }
    
    setIsScanning(true);
    setResult(null);

    try {
      const res = await analyzePayment(amount, recipient, context);
      setResult(res);
      addScan({
        module: 'UPI Analyzer',
        input_snippet: `₹${amount} to ${recipient}`,
        risk_score: res.risk_score,
        classification: res.is_fraud ? 'Likely Fraud' : 'Appears Safe'
      });
      addToast("Analysis complete", 'success');
    } catch (e: any) {
      addToast(e.message || "Failed to analyze payment", 'error');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-amber-500/10 rounded-full border border-amber-500/20 mb-4">
           <IndianRupee className="w-8 h-8 text-amber-500" />
        </div>
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-rose-400">UPI Fraud Analyzer</h2>
        <p className="text-slate-400 mt-2 max-w-lg mx-auto">Verify payment requests before entering your PIN. Specially trained on Indian scam patterns.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <div className="bg-[#080d14] border border-slate-800 rounded-2xl p-6 shadow-xl">
             <div className="space-y-5">
                <div>
                   <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Amount Requesting</label>
                   <div className="relative">
                      <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input 
                        type="number" 
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        className="w-full bg-[#050d14] border border-slate-700 rounded-xl py-3 pl-12 pr-4 text-xl font-mono text-slate-200 outline-none focus:border-amber-500 transition-colors"
                        placeholder="0.00"
                      />
                   </div>
                </div>

                <div>
                   <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Recipient UPI ID / Number</label>
                   <input 
                      type="text" 
                      value={recipient}
                      onChange={e => setRecipient(e.target.value)}
                      className="w-full bg-[#050d14] border border-slate-700 rounded-xl p-3 text-slate-200 outline-none focus:border-amber-500 transition-colors"
                      placeholder="e.g. 9876543210@ybl or unknown name"
                   />
                </div>

                <div>
                   <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Source Context</label>
                   <select 
                      value={context}
                      onChange={e => setContext(e.target.value)}
                      className="w-full bg-[#050d14] border border-slate-700 rounded-xl p-3 text-slate-200 outline-none focus:border-amber-500 transition-colors appearance-none"
                   >
                      <option value="WhatsApp">Received via WhatsApp from random number</option>
                      <option value="SMS">Link in SMS warning about electricity/bank block</option>
                      <option value="Call">On a phone call right now</option>
                      <option value="OLX/Marketplace">Buying/Selling on OLX or Facebook</option>
                      <option value="Known Person">Someone I know in emergency</option>
                      <option value="Unknown">Unknown Context</option>
                   </select>
                </div>

                <button
                   onClick={handleScan}
                   disabled={isScanning || !amount || !recipient}
                   className="w-full mt-4 py-4 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white rounded-xl font-bold tracking-widest transition-all shadow-[0_0_20px_rgba(245,158,11,0.2)] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 uppercase"
                >
                   {isScanning ? (
                      <><span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white border-t-2"></span> Analyzing Signals</>
                   ) : "Verify Transaction"}
                </button>
             </div>
         </div>

         <div className="relative">
            <AnimatePresence mode="wait">
               {isScanning ? (
                  <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full bg-[#080d14] border border-amber-500/30 rounded-2xl p-8 flex flex-col justify-center items-center text-center shadow-[inset_0_0_50px_rgba(245,158,11,0.05)]">
                     <Search className="w-16 h-16 text-amber-500 animate-bounce mb-4" />
                     <h3 className="text-xl font-bold text-amber-400 mb-2">Cross-checking parameters</h3>
                     <p className="text-sm text-slate-400 font-mono">Simulating VPA reputation index...</p>
                     <p className="text-sm text-slate-400 font-mono">Analyzing contextual urgency...</p>
                  </motion.div>
               ) : result ? (
                  <motion.div key="result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className={`h-full bg-[#080d14] border rounded-2xl p-6 shadow-xl relative overflow-hidden ${result.is_fraud ? 'border-red-500/50' : result.risk_score > 40 ? 'border-orange-500/50' : 'border-emerald-500/50'}`}>
                     <div className="flex border-b border-slate-800 pb-6 mb-6 gap-6">
                        <RiskGauge score={result.risk_score} />
                        <div className="flex flex-col justify-center">
                           <div className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1">AI Verdict</div>
                           <div className={`text-2xl font-bold ${result.is_fraud ? 'text-red-500 bg-red-500/10' : 'text-emerald-500 bg-emerald-500/10'} px-3 py-1 rounded inline-block w-max border ${result.is_fraud ? 'border-red-500/50' : 'border-emerald-500/50'}`}>
                             {result.verdict}
                           </div>
                        </div>
                     </div>
                     
                     <div className="space-y-6">
                        {result.red_flags && result.red_flags.length > 0 && (
                           <div>
                              <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2 mb-3">
                                <ShieldAlert className="w-4 h-4 text-orange-500" /> Highlighted Risks
                              </h4>
                              <div className="space-y-2">
                                 {result.red_flags.map((flag: string, i: number) => (
                                   <div key={i} className="text-sm text-slate-300 bg-red-500/5 border border-red-500/10 p-2.5 rounded-lg">
                                       <span className="text-orange-500 mr-2 font-bold select-none">•</span> {flag}
                                   </div>
                                 ))}
                              </div>
                           </div>
                        )}

                        <div className={`mt-6 p-4 rounded-xl border ${result.action === 'Do Not Pay' ? 'bg-red-500/10 border-red-500/30' : result.action === 'Verify First' ? 'bg-orange-500/10 border-orange-500/30' : 'bg-emerald-500/10 border-emerald-500/30'}`}>
                           <div className="flex items-center gap-3 mb-2">
                              {result.action === 'Do Not Pay' ? <HandIcon className="w-6 h-6 text-red-500" /> : result.action === 'Verify First' ? <ShieldAlert className="w-6 h-6 text-orange-500" /> : <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                              <span className={`font-bold uppercase tracking-wide text-lg ${result.action === 'Do Not Pay' ? 'text-red-400' : result.action === 'Verify First' ? 'text-orange-400' : 'text-emerald-400'}`}>
                                 {result.action}
                              </span>
                           </div>
                           <p className="text-slate-300 text-sm">{
                              result.action === 'Do Not Pay' ? 'Highly likely to be a scam. Block this contact and do not enter your UPI PIN.' :
                              result.action === 'Verify First' ? 'Proceed with extreme caution. Verify the identity offline if possible before paying.' :
                              'No obvious scam patterns detected, but always ensure you know the recipient.'
                           }</p>
                        </div>
                     </div>
                  </motion.div>
               ) : (
                  <motion.div key="empty" className="h-full bg-[#080d14] border border-slate-800 border-dashed rounded-2xl flex flex-col items-center justify-center text-slate-500 p-8 text-center min-h-[400px]">
                     <Shield className="w-16 h-16 mb-4 opacity-20" />
                     <p className="font-bold">Awaiting Transaction Details</p>
                     <p className="text-sm mt-2 max-w-xs">Fill in the UPI details to get an instant AI fraud risk analysis.</p>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>
      </div>
    </div>
  );
}
