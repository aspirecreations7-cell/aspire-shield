import { useState, useEffect } from 'react';
import { Shield, ShieldAlert, Activity, FileText, Smartphone, Lock, Search, Map as MapIcon, Flag, Bot, User, Menu, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Tab } from './types';
import { ToastProvider } from './components/Toast';

import Dashboard from './components/Dashboard';
import Analyzer from './components/Analyzer';
import Honeytrap from './components/Honeytrap';
import WhatsAppScanner from './components/WhatsAppScanner';
import DocumentForensics from './components/DocumentForensics';
import PaymentAnalyzer from './components/PaymentAnalyzer';
import UrlScanner from './components/UrlScanner';
import OsintScanner from './components/OsintScanner';
import IndiaThreatMap from './components/IndiaThreatMap';
import ReportScam from './components/ReportScam';
import AiAgent, { AiAgentBubble } from './components/AiAgent';
import About from './components/About';

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('DASHBOARD');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [splashStep, setSplashStep] = useState(0);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const splashMessages = [
    "Initializing AI Engine...",
    "Loading Threat Database...",
    "Calibrating Models...",
    "System Ready."
  ];

  useEffect(() => {
    if (showSplash) {
      let step = 0;
      const interval = setInterval(() => {
        step++;
        if (step < splashMessages.length) {
          setSplashStep(step);
        } else {
          clearInterval(interval);
          setTimeout(() => {
            setShowSplash(false);
            if (!localStorage.getItem('aspire_shield_onboarding')) {
              setShowOnboarding(true);
            }
          }, 600);
        }
      }, 700);
      return () => clearInterval(interval);
    }
  }, [showSplash, splashMessages.length]);

  const dismissOnboarding = () => {
    localStorage.setItem('aspire_shield_onboarding', 'true');
    setShowOnboarding(false);
  };

  const navItems = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: Activity },
    { id: 'ANALYZER', label: 'Threat Analyzer', icon: ShieldAlert },
    { id: 'HONEYTRAP', label: 'SSH Honeytrap', icon: Lock },
    { id: 'WHATSAPP', label: 'WhatsApp Scanner', icon: Smartphone },
    { id: 'DOCUMENTS', label: 'Document Forensics', icon: FileText },
    { id: 'PAYMENT', label: 'UPI Analysis', icon: Shield },
    { id: 'URL', label: 'URL Scanner', icon: Search },
    { id: 'OSINT', label: 'OSINT Scanner', icon: Search },
    { id: 'INDIA_MAP', label: 'Threat Map', icon: MapIcon },
    { id: 'REPORT', label: 'Report Scam', icon: Flag },
    { id: 'AI_AGENT', label: 'AI Agent', icon: Bot },
    { id: 'ABOUT', label: 'About', icon: User },
  ] as const;

  if (showSplash) {
    return (
      <div className="min-h-screen bg-[#050d14] flex flex-col items-center justify-center text-cyan-400 font-mono relative overflow-hidden">
        <div className="particle-canvas">
          {Array.from({ length: 30 }).map((_, i) => (
             <div key={i} className="particle" style={{
               left: `${Math.random() * 100}%`,
               animationDuration: `${Math.random() * 3 + 2}s`,
               animationDelay: `${Math.random() * 2}s`,
               width: `${Math.random() * 4 + 2}px`,
               height: `${Math.random() * 4 + 2}px`
             }} />
          ))}
        </div>
        <motion.div
           initial={{ scale: 0.8, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="z-10 flex flex-col items-center"
        >
          <Shield className="w-24 h-24 mb-8 text-cyan-400 animate-pulse" />
          <h1 className="text-4xl font-bold mb-4 tracking-wider uppercase text-slate-100">Aspire Shield <span className="text-cyan-500">v7</span></h1>
          <AnimatePresence mode="wait">
            <motion.p
              key={splashStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-lg text-cyan-200"
            >
              {splashMessages[splashStep]}
            </motion.p>
          </AnimatePresence>
          <div className="w-64 h-1 bg-slate-800 rounded-full mt-8 overflow-hidden">
             <motion.div 
               className="h-full bg-cyan-500"
               initial={{ width: '0%' }}
               animate={{ width: `${((splashStep + 1) / splashMessages.length) * 100}%` }}
             />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050d14] flex text-slate-200 font-sans relative overflow-x-hidden">
       {/* Background particles for the app */}
       <div className="particle-canvas fixed inset-0 pointer-events-none opacity-20">
          {Array.from({ length: 20 }).map((_, i) => (
             <div key={i} className="particle" style={{
               left: `${Math.random() * 100}%`,
               animationDuration: `${Math.random() * 5 + 5}s`,
               animationDelay: `${Math.random() * 5}s`,
               width: `${Math.random() * 3 + 1}px`,
               height: `${Math.random() * 3 + 1}px`
             }} />
          ))}
        </div>

      {/* Sidebar Navigation */}
      <aside className={`fixed md:static inset-y-0 left-0 w-64 bg-[#080d14] border-r border-slate-800/50 z-40 transform transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex items-center gap-3">
          <Shield className="w-8 h-8 text-cyan-400" />
          <h2 className="text-xl font-bold tracking-widest text-slate-100">ASPIRE <span className="text-cyan-500">v7</span></h2>
        </div>
        <nav className="mt-6 px-4 space-y-1 h-[calc(100vh-100px)] overflow-y-auto pb-20">
          {navItems.map((item: { id: Tab; label: string; icon: any }) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id as Tab); setIsMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive ? 'bg-cyan-900/40 text-cyan-400 border border-cyan-800/50 shadow-[0_0_15px_rgba(0,229,255,0.15)]' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen z-10 w-full relative">
        <header className="h-16 flex items-center justify-between px-4 md:px-8 border-b border-slate-800/50 bg-[#080d14]/80 backdrop-blur-md sticky top-0 z-20">
          <button className="md:hidden p-2 text-slate-400 hover:text-white" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="hidden md:flex text-sm text-cyan-500 font-mono">
             SYSTEM_STATUS: <span className="text-emerald-400 ml-2 animate-pulse">ONLINE</span>
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <button className="p-2 relative text-slate-400 hover:text-cyan-400 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-8 overflow-y-auto w-full max-w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto w-full"
            >
              {activeTab === 'DASHBOARD' && <Dashboard onNavigate={(t) => setActiveTab(t as Tab)} />}
              {activeTab === 'ANALYZER' && <Analyzer />}
              {activeTab === 'HONEYTRAP' && <Honeytrap />}
              {activeTab === 'WHATSAPP' && <WhatsAppScanner />}
              {activeTab === 'DOCUMENTS' && <DocumentForensics />}
              {activeTab === 'PAYMENT' && <PaymentAnalyzer />}
              {activeTab === 'URL' && <UrlScanner />}
              {activeTab === 'OSINT' && <OsintScanner />}
              {activeTab === 'INDIA_MAP' && <IndiaThreatMap />}
              {activeTab === 'REPORT' && <ReportScam />}
              {activeTab === 'AI_AGENT' && <AiAgent />}
              {activeTab === 'ABOUT' && <About />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Onboarding Modal */}
      <AnimatePresence>
        {showOnboarding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.9 }}
               className="bg-[#080d14] border border-cyan-800/50 p-8 rounded-2xl max-w-md w-full shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-indigo-500" />
              <div className="flex justify-center mb-6">
                 <Shield className="w-16 h-16 text-cyan-400" />
              </div>
              <h2 className="text-2xl font-bold text-center mb-4 text-slate-100">Welcome to Aspire Shield</h2>
              <ul className="space-y-4 mb-8 text-slate-300">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-cyan-900/50 flex items-center justify-center flex-shrink-0 mt-0.5"><span className="text-cyan-400 text-xs font-bold">1</span></div>
                  <p>Harness Gemini 2.0 AI for advanced threat detection and risk analysis.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-900/50 flex items-center justify-center flex-shrink-0 mt-0.5"><span className="text-indigo-400 text-xs font-bold">2</span></div>
                  <p>Scan WhatsApp forwards, suspicious URLs, documents, and UPI payments instantly.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-red-900/50 flex items-center justify-center flex-shrink-0 mt-0.5"><span className="text-red-400 text-xs font-bold">3</span></div>
                  <p>All analysis happens locally passing directly to the AI—your data stays secure.</p>
                </li>
              </ul>
               <button 
                onClick={dismissOnboarding}
                className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-bold tracking-wide transition-colors"
              >
                INITIALIZE SYSTEM
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Floating AI Agent */}
      <AiAgentBubble />

    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
