import { useState, useEffect, useRef  } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { chatWithAgent } from '../services/geminiService';
import { useScanHistory } from '../hooks/useScanHistory';
import { Bot, X, Send, User as UserIcon, ShieldAlert, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export const AiAgentBubble = () => {
   const [isOpen, setIsOpen] = useState(false);
   const [messages, setMessages] = useState<{role: 'user'|'agent', content: string}[]>([
      { role: 'agent', content: "Hello! I am Aspire Shield AI. I process operations strictly locally via your API key. How can I assist you with your security needs today?" }
   ]);
   const [input, setInput] = useState('');
   const [isTyping, setIsTyping] = useState(false);
   const { scans } = useScanHistory();
   const messagesEndRef = useRef<HTMLDivElement>(null);

   const sessionContext = JSON.stringify(scans.slice(0, 3).map(s => ({ module: s.module, risk: s.risk_score, result: s.classification })));

   useEffect(() => {
     if (isOpen) {
       messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
     }
   }, [messages, isOpen, isTyping]);

   const handleSend = async () => {
       if (!input.trim()) return;
       const userMsg = input;
       setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
       setInput('');
       setIsTyping(true);

       try {
           const historyText = messages.map(m => `${m.role === 'user' ? 'User' : 'Agent'}: ${m.content}`);
           historyText.push(`User: ${userMsg}`);
           const reply = await chatWithAgent(historyText, sessionContext);
           setMessages(prev => [...prev, { role: 'agent', content: reply }]);
       } catch (e: any) {
           setMessages(prev => [...prev, { role: 'agent', content: `System Error: Unable to reach AI core. ${e.message}` }]);
       } finally {
           setIsTyping(false);
       }
   };

   return (
       <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
           <AnimatePresence>
               {isOpen && (
                   <motion.div 
                      initial={{ opacity: 0, y: 20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 20, scale: 0.9 }}
                      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                      className="bg-[#080d14] border border-cyan-800/50 rounded-2xl shadow-[0_0_40px_rgba(0,229,255,0.15)] overflow-hidden w-full max-w-[380px] h-[550px] mb-4 flex flex-col"
                   >
                       {/* Header */}
                       <div className="bg-gradient-to-r from-slate-900 to-[#080d14] border-b border-slate-800 p-4 flex justify-between items-center">
                          <div className="flex items-center gap-3">
                             <div className="relative">
                                <div className="w-10 h-10 bg-cyan-900/30 rounded-full flex items-center justify-center border border-cyan-500/30 text-cyan-400">
                                   <Bot className="w-6 h-6" />
                                </div>
                                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-[#080d14] rounded-full"></span>
                             </div>
                             <div>
                                <h3 className="text-slate-100 font-bold text-sm">Aspire Shield AI</h3>
                                <div className="text-cyan-500 text-xs font-mono uppercase tracking-widest flex items-center gap-1"><Sparkles className="w-3 h-3"/> Local Engine Active</div>
                             </div>
                          </div>
                          <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors p-2">
                             <X className="w-5 h-5" />
                          </button>
                       </div>

                       {/* Chat Area */}
                       <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#050d14]">
                          {messages.map((m, i) => (
                             <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                   <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === 'user' ? 'bg-indigo-900/50 text-indigo-400 border border-indigo-500/30' : 'bg-cyan-900/30 text-cyan-400 border border-cyan-500/30'}`}>
                                      {m.role === 'user' ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                                   </div>
                                   <div className={`p-3 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'}`}>
                                      {m.role === 'user' ? (
                                         m.content
                                      ) : (
                                         <div className="prose prose-invert prose-cyan max-w-none prose-p:my-1 prose-ul:my-1 text-sm text-slate-200">
                                            <ReactMarkdown>{m.content}</ReactMarkdown>
                                         </div>
                                      )}
                                   </div>
                                </div>
                             </div>
                          ))}
                          {isTyping && (
                             <div className="flex justify-start">
                                <div className="flex gap-3 max-w-[85%] flex-row">
                                   <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-cyan-900/30 text-cyan-400 border border-cyan-500/30">
                                      <Bot className="w-4 h-4" />
                                   </div>
                                   <div className="p-3 bg-slate-800 text-slate-200 rounded-2xl rounded-tl-none border border-slate-700 flex gap-1 items-center">
                                      <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                      <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                      <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                                   </div>
                                </div>
                             </div>
                          )}
                          <div ref={messagesEndRef} />
                       </div>

                       {/* Input Area */}
                       <div className="p-4 bg-[#080d14] border-t border-slate-800">
                          <div className="relative flex items-center">
                             <input 
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleSend()}
                                placeholder="Ask AI Security Agent..."
                                className="w-full bg-[#050d14] border border-slate-700 focus:border-cyan-500 outline-none rounded-full py-3 pl-4 pr-12 text-sm text-slate-200"
                             />
                             <button 
                                onClick={handleSend}
                                disabled={!input.trim() || isTyping}
                                className="absolute right-2 p-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full transition-colors disabled:opacity-50 disabled:bg-slate-700"
                             >
                                <Send className="w-4 h-4" />
                             </button>
                          </div>
                          <div className="text-center mt-2 text-[10px] text-slate-500 uppercase tracking-widest font-mono">Powered by Gemini 2.0</div>
                       </div>
                   </motion.div>
               )}
           </AnimatePresence>

           <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(!isOpen)}
              className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all border-2 ${isOpen ? 'bg-slate-800 border-slate-600 text-slate-400' : 'bg-cyan-600 border-cyan-400 text-white shadow-[0_0_20px_rgba(0,229,255,0.4)]'}`}
           >
              {isOpen ? <X className="w-6 h-6" /> : <Bot className="w-8 h-8" />}
           </motion.button>
       </div>
   );
};

export default function AiAgent() {
   return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-6">
         <div className="relative">
             <div className="absolute inset-0 bg-cyan-500 blur-[80px] opacity-20 rounded-full"></div>
             <Bot className="w-32 h-32 text-cyan-400 relative z-10 animate-pulse" />
         </div>
         <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-400 uppercase tracking-widest">AI Core Active</h2>
         <p className="text-slate-400 text-lg">
            The Aspire Shield AI Agent operates globally. You can summon it anytime from the bubble in the bottom right corner of your screen. It maintains context of your recent scan activities.
         </p>
         <button onClick={() => {
             // Dispatch a custom event to open bubble if possible, or just instruct user.
             // Given architecture, instructing user is simpler.
             window.alert("Click the floating bubble in the bottom right corner!");
         }} className="hidden md:inline-flex px-8 py-3 bg-cyan-600/20 border border-cyan-500/50 text-cyan-400 rounded-full items-center gap-2 font-bold hover:bg-cyan-600/30 transition-colors">
            <ShieldAlert className="w-5 h-5" /> Activate Assistant
         </button>
      </div>
   );
}
