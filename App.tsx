
import React, { useState, useCallback } from 'react';
import Layout from './components/Layout';
import DiagnosisForm from './components/DiagnosisForm';
import DiagnosisResult from './components/DiagnosisResult';
import VoiceDiagnostic from './components/VoiceDiagnostic';
import { AppView, DiagnosisParams, DiagnosisResult as TDiagnosisResult, UserLevel } from './types';
import { getDiagnosis } from './services/geminiService';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.FORM);
  const [userLevel, setUserLevel] = useState<UserLevel>('GRATUIT');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TDiagnosisResult | null>(null);

  const handleDiagnosisSubmit = useCallback(async (params: DiagnosisParams) => {
    setIsLoading(true);
    setResult(null);
    try {
      const data = await getDiagnosis(params);
      setResult(data);
    } catch (error) {
      console.error("Diagnosis error:", error);
      alert("Désolé, une erreur est survenue lors du diagnostic. Vérifie ta connexion.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const renderContent = () => {
    switch (activeView) {
      case AppView.FORM:
        return result ? (
          <DiagnosisResult result={result} onReset={() => setResult(null)} />
        ) : (
          <DiagnosisForm onSubmit={handleDiagnosisSubmit} isLoading={isLoading} userLevel={userLevel} />
        );
      case AppView.VOICE:
        return <VoiceDiagnostic userLevel={userLevel} />;
      case AppView.SETTINGS:
        return (
          <div className="p-6 text-center animate-fadeIn">
            <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
              <div className="w-20 h-20 bg-slate-700 rounded-full mx-auto mb-4 flex items-center justify-center border-4 border-yellow-500/20">
                <i className="fa-solid fa-user text-3xl text-slate-400"></i>
              </div>
              <h2 className="text-xl font-bold mb-1">Mécano du 225</h2>
              <p className="text-slate-400 text-sm mb-6">Inscrit depuis le 24/05/2024</p>
              
              <div className="space-y-3">
                <div className={`p-4 rounded-xl border flex justify-between items-center transition-all ${userLevel === 'PRO' ? 'bg-indigo-600/20 border-indigo-500' : 'bg-slate-900 border-slate-700'}`}>
                  <div className="text-left">
                    <p className="font-bold text-sm">Mode Actuel</p>
                    <p className="text-xs text-slate-400">{userLevel === 'PRO' ? 'Diagnostic illimité & complet' : 'Diagnostic limité'}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-[10px] font-bold ${userLevel === 'PRO' ? 'bg-indigo-600' : 'bg-slate-700 text-slate-400'}`}>
                    {userLevel}
                  </span>
                </div>

                {userLevel === 'GRATUIT' && (
                  <button 
                    onClick={() => setUserLevel('PRO')}
                    className="w-full py-4 bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-900 font-bold rounded-xl shadow-lg active:scale-95 transition-all"
                  >
                    PASSER EN VERSION PRO
                  </button>
                )}
                
                {userLevel === 'PRO' && (
                  <button 
                    onClick={() => setUserLevel('GRATUIT')}
                    className="w-full py-4 bg-slate-700 text-white font-bold rounded-xl active:scale-95 transition-all"
                  >
                    REPASSER EN GRATUIT (DÉMO)
                  </button>
                )}
              </div>

              <div className="mt-8 text-left space-y-4">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Informations</h3>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <i className="fa-solid fa-envelope text-slate-500"></i>
                  <span>support@mecanopro.ci</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <i className="fa-solid fa-phone text-slate-500"></i>
                  <span>+225 07 00 00 00 00</span>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Layout activeView={activeView} setActiveView={setActiveView} userLevel={userLevel}>
      {renderContent()}
    </Layout>
  );
};

export default App;
