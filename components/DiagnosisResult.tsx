
import React from 'react';
import { DiagnosisResult as TDiagnosisResult } from '../types';

interface DiagnosisResultProps {
  result: TDiagnosisResult;
  onReset: () => void;
}

const DiagnosisResult: React.FC<DiagnosisResultProps> = ({ result, onReset }) => {
  // Simple markdown-ish to JSX conversion for the specific structure
  const formatContent = (text: string) => {
    return text.split('\n').map((line, idx) => {
      if (line.startsWith('🔍') || line.startsWith('🔧') || line.startsWith('🧩') || line.startsWith('💡') || line.startsWith('⏱️') || line.startsWith('💸')) {
        return <h3 key={idx} className="font-bold text-yellow-500 mt-4 mb-2 flex items-center gap-2">{line}</h3>;
      }
      if (line.trim().startsWith('👉')) {
        return <div key={idx} className="mt-6 p-4 bg-indigo-600/20 border border-indigo-500/30 rounded-xl text-indigo-300 font-bold text-sm text-center">{line}</div>;
      }
      return <p key={idx} className="text-slate-300 text-sm mb-1 ml-2">{line}</p>;
    });
  };

  return (
    <div className="p-4 animate-slideUp">
      <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-6 shadow-2xl">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-xl font-bold">Rapport Technique</h2>
          <button onClick={onReset} className="text-slate-400 hover:text-white transition-colors">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>
        
        <div className="space-y-1">
          {formatContent(result.content)}
        </div>

        {result.groundingLinks && result.groundingLinks.length > 0 && (
          <div className="mt-6 pt-4 border-t border-slate-700">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Sources Google Search</h4>
            <div className="space-y-2">
              {result.groundingLinks.map((link, idx) => (
                <a 
                  key={idx} 
                  href={link.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block text-xs text-blue-400 hover:underline truncate"
                >
                  <i className="fa-solid fa-link mr-1"></i> {link.title}
                </a>
              ))}
            </div>
          </div>
        )}

        <button 
          onClick={onReset}
          className="w-full mt-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
        >
          <i className="fa-solid fa-arrow-left"></i>
          RETOUR AU FORMULAIRE
        </button>
      </div>
    </div>
  );
};

export default DiagnosisResult;
