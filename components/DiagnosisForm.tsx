
import React, { useState } from 'react';
import { DiagnosisParams, FuelType, UserLevel } from '../types';

interface DiagnosisFormProps {
  onSubmit: (params: DiagnosisParams) => void;
  isLoading: boolean;
  userLevel: UserLevel;
}

const DiagnosisForm: React.FC<DiagnosisFormProps> = ({ onSubmit, isLoading, userLevel }) => {
  const [marque, setMarque] = useState('');
  const [modele, setModele] = useState('');
  const [carburant, setCarburant] = useState<FuelType>('Essence');
  const [symptome, setSymptome] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!marque || !symptome) return;
    onSubmit({ marque, modele, carburant, symptome, userLevel });
  };

  return (
    <div className="p-4 animate-fadeIn">
      <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50 backdrop-blur-sm">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <i className="fa-solid fa-car-side text-yellow-500"></i>
          Nouvel entretien
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">Marque du véhicule *</label>
            <input 
              required
              type="text" 
              placeholder="Ex: Toyota, Hyundai..." 
              value={marque}
              onChange={(e) => setMarque(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">Modèle (si connu)</label>
            <input 
              type="text" 
              placeholder="Ex: Corolla, Tucson..." 
              value={modele}
              onChange={(e) => setModele(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-yellow-500/50"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">Type de carburant</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                type="button"
                onClick={() => setCarburant('Essence')}
                className={`py-3 rounded-xl border font-bold transition-all ${carburant === 'Essence' ? 'bg-yellow-500 border-yellow-500 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
              >
                ESSENCE
              </button>
              <button 
                type="button"
                onClick={() => setCarburant('Diesel')}
                className={`py-3 rounded-xl border font-bold transition-all ${carburant === 'Diesel' ? 'bg-yellow-500 border-yellow-500 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
              >
                DIESEL
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">C'est quoi le problème ? *</label>
            <textarea 
              required
              rows={3}
              placeholder="Explique ce que la voiture fait (bruit, fumée, cale...)" 
              value={symptome}
              onChange={(e) => setSymptome(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-yellow-500/50"
            />
          </div>
          <button 
            disabled={isLoading}
            className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-xl ${isLoading ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-yellow-500 text-slate-900 hover:bg-yellow-400 active:scale-95 shadow-yellow-500/10'}`}
          >
            {isLoading ? (
              <i className="fa-solid fa-spinner fa-spin text-xl"></i>
            ) : (
              <>
                <i className="fa-solid fa-bolt"></i>
                LANCER LE DIAGNOSTIC
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DiagnosisForm;
