
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { SYSTEM_INSTRUCTION_TEXT, createPcmBlob, decodeBase64, decodeAudioData } from '../services/geminiService';

const VoiceDiagnostic: React.FC<{ userLevel: 'GRATUIT' | 'PRO' }> = ({ userLevel }) => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState('Prêt à écouter');
  const [transcriptions, setTranscriptions] = useState<string[]>([]);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const handleStop = useCallback(() => {
    setIsActive(false);
    setStatus('Prêt à écouter');
    if (sessionRef.current) {
      // In a real env, we'd close the session properly
      sessionRef.current = null;
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
  }, []);

  const startConversation = async () => {
    try {
      setIsActive(true);
      setStatus('Connexion...');
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setStatus('En ligne - Parle au mécano');
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) {
               setTranscriptions(prev => [...prev.slice(-4), message.serverContent?.outputTranscription?.text || '']);
            }

            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              const ctx = outputContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decodeBase64(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.onended = () => sourcesRef.current.delete(source);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error('Live API Error:', e);
            setStatus('Erreur de connexion');
            handleStop();
          },
          onclose: () => handleStop()
        },
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } // Voice with a bit more grit
          },
          systemInstruction: SYSTEM_INSTRUCTION_TEXT + " Tu réponds par la voix. Sois très bref et percutant comme un chef d'atelier.",
        }
      });

      sessionRef.current = await sessionPromise;

    } catch (err) {
      console.error(err);
      setStatus('Micro refusé ou erreur');
      setIsActive(false);
    }
  };

  return (
    <div className="p-4 flex flex-col items-center justify-center min-h-[60vh] animate-fadeIn">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Mécano Vocal</h2>
        <p className="text-slate-400 text-sm">Explique ta panne à haute voix, je t'écoute.</p>
      </div>

      <div className="relative mb-12">
        {isActive && (
          <>
            <div className="absolute inset-0 bg-yellow-500/20 rounded-full animate-ping scale-150"></div>
            <div className="absolute inset-0 bg-yellow-500/10 rounded-full animate-pulse scale-125"></div>
          </>
        )}
        <button 
          onClick={isActive ? handleStop : startConversation}
          className={`w-32 h-32 rounded-full flex items-center justify-center transition-all shadow-2xl z-10 relative border-8 ${isActive ? 'bg-red-500 border-red-900/50' : 'bg-yellow-500 border-yellow-900/50'}`}
        >
          <i className={`fa-solid ${isActive ? 'fa-stop text-4xl' : 'fa-microphone text-5xl'} text-slate-900`}></i>
        </button>
      </div>

      <div className="text-center">
        <div className={`text-lg font-bold transition-colors ${isActive ? 'text-yellow-500' : 'text-slate-500'}`}>
          {status}
        </div>
        
        {isActive && transcriptionHistory(transcriptions)}
      </div>

      {userLevel === 'GRATUIT' && (
        <div className="mt-8 p-3 bg-slate-800 rounded-lg text-[10px] text-slate-400 border border-slate-700 text-center max-w-[200px]">
          En mode gratuit, les réponses sont courtes. Passe PRO pour plus de détails.
        </div>
      )}
    </div>
  );
};

const transcriptionHistory = (history: string[]) => (
  <div className="mt-6 space-y-2 max-w-xs overflow-hidden">
    {history.map((t, i) => (
      <p key={i} className="text-xs text-slate-400 italic opacity-80 animate-fadeIn">{t}</p>
    ))}
  </div>
);

export default VoiceDiagnostic;
