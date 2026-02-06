
import React from 'react';
import { AppView } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  userLevel: 'GRATUIT' | 'PRO';
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, setActiveView, userLevel }) => {
  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto relative shadow-2xl bg-slate-900 border-x border-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center text-slate-900 shadow-lg shadow-yellow-500/20">
            <i className="fa-solid fa-screwdriver-wrench text-xl"></i>
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Mécano Pro</h1>
            <p className="text-xs text-yellow-500 font-medium">Côte d'Ivoire 🇨🇮</p>
          </div>
        </div>
        <div className={`px-2 py-1 rounded text-[10px] font-bold ${userLevel === 'PRO' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
          {userLevel}
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 pb-24 overflow-y-auto">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 p-3 flex justify-around items-center z-50">
        <button 
          onClick={() => setActiveView(AppView.FORM)}
          className={`flex flex-col items-center gap-1 transition-colors ${activeView === AppView.FORM ? 'text-yellow-500' : 'text-slate-400'}`}
        >
          <i className="fa-solid fa-search text-xl"></i>
          <span className="text-[10px] font-medium">Diagnostic</span>
        </button>
        <button 
          onClick={() => setActiveView(AppView.VOICE)}
          className={`flex flex-col items-center gap-1 transition-colors ${activeView === AppView.VOICE ? 'text-yellow-500' : 'text-slate-400'}`}
        >
          <div className={`w-12 h-12 -mt-8 rounded-full flex items-center justify-center shadow-xl border-4 border-slate-900 transition-all ${activeView === AppView.VOICE ? 'bg-yellow-500 text-slate-900' : 'bg-slate-800 text-slate-300'}`}>
            <i className="fa-solid fa-microphone text-xl"></i>
          </div>
          <span className="text-[10px] font-medium">Parler</span>
        </button>
        <button 
          onClick={() => setActiveView(AppView.SETTINGS)}
          className={`flex flex-col items-center gap-1 transition-colors ${activeView === AppView.SETTINGS ? 'text-yellow-500' : 'text-slate-400'}`}
        >
          <i className="fa-solid fa-user-gear text-xl"></i>
          <span className="text-[10px] font-medium">Profil</span>
        </button>
      </nav>
    </div>
  );
};

export default Layout;
