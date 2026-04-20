import { motion } from 'framer-motion';
import { Shield, Brain, Zap, Globe, Lock, Code, Database, ExternalLink } from 'lucide-react';

export default function About() {
  const capabilities = [
    { icon: Brain, title: "Threat Analysis Matrix", desc: "Advanced AI-driven analysis of text and image payloads for phishing and malware intent." },
    { icon: Globe, title: "OSINT Intelligence", desc: "Live surface web correlation using Gemini Search Grounding capabilities." },
    { icon: Lock, title: "SSH Honeytrap", desc: "Simulates vulnerable endpoints to trap, analyze and profile automated brute-force attacks." },
    { icon: Shield, title: "Zero-Knowledge Core", desc: "All API requests go directly from your browser to the AI—no middleman backend." },
    { icon: Database, title: "Document Forensics", desc: "Extract metadata and detect deep-fakes or digital tampering in PDFs and receipts." },
    { icon: Zap, title: "Instant UPI Verification", desc: "Cross-references Indian scam topologies to assign risk scores to payment requests." },
  ];

  return (
    <div className="space-y-16 max-w-5xl mx-auto pb-12">
      
      {/* Hero Section */}
      <div className="relative pt-12 pb-8 border-b border-slate-800 flex flex-col items-center text-center">
         <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#050d14] to-[#050d14] -z-10 pointer-events-none"></div>
         <Shield className="w-24 h-24 text-indigo-500 mb-6 drop-shadow-[0_0_20px_rgba(99,102,241,0.5)]" />
         <h1 className="text-5xl md:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-cyan-400 tracking-tight mb-4">
             Detect · Analyze · Protect
         </h1>
         <p className="text-xl text-slate-400 max-w-2xl leading-relaxed font-light">
            Aspire Shield is an elite AI-powered cybersecurity decision engine built to democratize digital safety.
         </p>
      </div>

      {/* Capabilities Grid */}
      <div>
         <div className="flex items-center gap-4 mb-8">
            <h2 className="text-2xl font-bold uppercase tracking-widest text-slate-100">System Capabilities</h2>
            <div className="flex-1 h-px bg-slate-800"></div>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {capabilities.map((cap, i) => (
               <motion.div 
                 key={i}
                 initial={{ opacity: 0, y: 20 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ delay: i * 0.1 }}
                 className="bg-[#080d14] border border-slate-800 p-6 rounded-2xl hover:border-indigo-500/50 transition-colors group"
               >
                  <cap.icon className="w-10 h-10 text-indigo-400 mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="text-lg font-bold text-slate-200 mb-2">{cap.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{cap.desc}</p>
               </motion.div>
            ))}
         </div>
      </div>

      {/* Founder Card */}
      <motion.div 
         initial={{ opacity: 0, scale: 0.95 }}
         whileInView={{ opacity: 1, scale: 1 }}
         viewport={{ once: true }}
         className="relative bg-[#080d14] border border-slate-800 rounded-3xl p-8 md:p-12 shadow-2xl overflow-hidden"
      >
         <div className="absolute -inset-[1px] bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 rounded-3xl opacity-20 blur-sm -z-10 group-hover:opacity-40 transition-opacity"></div>
         
         <div className="flex flex-col md:flex-row gap-10 items-center md:items-start relative z-10">
            
            {/* Photo Column */}
            <div className="flex flex-col items-center">
               <div className="relative group/photo">
                  {/* Spinning dashed ring */}
                  <div className="absolute -inset-4 border-2 border-dashed border-indigo-500/30 rounded-full animate-[spin_10s_linear_infinite]"></div>
                  
                  <img 
                    src="https://ui-avatars.com/api/?name=Syed+Sameer&background=1e1b4b&color=818cf8&size=400&bold=true" 
                    alt="Syed Sameer"
                    className="w-48 h-48 rounded-full border-4 border-[#080d14] shadow-[0_0_30px_rgba(99,102,241,0.3)] object-cover bg-slate-900"
                  />
                  
                  {/* Active Pulse Badge */}
                  <div className="absolute bottom-2 right-6 bg-emerald-500 text-[#080d14] text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full flex items-center gap-2 border-2 border-[#080d14]">
                     <span className="w-1.5 h-1.5 bg-[#080d14] rounded-full animate-ping"></span> Active
                  </div>
               </div>
               
               <div className="mt-8 text-center md:text-left w-full flex flex-col items-center md:items-start">
                   <div className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-bold uppercase tracking-widest rounded mb-3">FOUNDER & LEAD DEVELOPER</div>
                   <h2 className="text-3xl font-black text-white mb-1">Syed Sameer</h2>
                   <div className="text-slate-400 font-mono text-sm mb-4">Aspire Creations</div>
                   
                   <a href="https://linkedin.com/in/syed-sameer" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-medium transition-colors text-sm">
                      <ExternalLink className="w-4 h-4" /> LinkedIn Profile
                   </a>
               </div>
            </div>

            {/* Bio Column */}
            <div className="flex-1 space-y-6">
               <div className="text-slate-300 leading-relaxed text-lg">
                  <span className="font-bold text-white">Syed Sameer</span> is the visionary behind Aspire Shield — an AI-powered cybersecurity decision engine built to democratize digital safety. Leveraging Google Gemini AI, he engineered this platform to help everyday users detect threats with expert-level precision.
               </div>

               <blockquote className="border-l-4 border-cyan-500 pl-6 py-2 italic text-slate-400 font-serif text-xl">
                  "Our vision is to make cybersecurity simple, intelligent and accessible to everyone — using the transformative power of Artificial Intelligence."
               </blockquote>

               <div>
                   <h4 className="text-xs uppercase text-slate-500 font-bold tracking-widest mb-3">Core Technologies</h4>
                   <div className="flex flex-wrap gap-2">
                       {['Google AI Studio', 'Gemini AI', 'React', 'TypeScript', 'Vite', 'Tailwind CSS'].map(tag => (
                          <span key={tag} className="px-3 py-1.5 bg-[#050d14] border border-slate-700 text-slate-300 text-sm rounded-lg flex items-center gap-2">
                             <Code className="w-3 h-3 text-cyan-500" /> {tag}
                          </span>
                       ))}
                   </div>
               </div>

               <div>
                   <h4 className="text-xs uppercase text-slate-500 font-bold tracking-widest mb-3">Platform Roadmap</h4>
                   <div className="flex flex-wrap gap-2">
                       <span className="px-3 py-1 border border-indigo-500/30 text-indigo-300 text-xs rounded-full">Browser Extension (Coming Soon)</span>
                       <span className="px-3 py-1 border border-purple-500/30 text-purple-300 text-xs rounded-full">WhatsApp Bot (In Research)</span>
                       <span className="px-3 py-1 border border-slate-700 text-slate-400 text-xs rounded-full">B2B API (Planned)</span>
                   </div>
               </div>
            </div>
         </div>
      </motion.div>

      {/* Footer */}
      <div className="border-t border-slate-800 pt-8 mt-16 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-mono text-slate-500">
         <div className="flex items-center gap-2">
             <Shield className="w-4 h-4 text-indigo-500" /> Aspire Shield v7.0 · AI Engine Active
         </div>
         <div>
             Aspire Creations · Built with <span className="text-red-500">❤</span> in India
         </div>
      </div>
    </div>
  );
}
