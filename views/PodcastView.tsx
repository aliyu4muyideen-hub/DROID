
import React, { useState, useEffect, useRef } from 'react';
import { AudioSettings, RecordingState, AppMode } from '../types';
import { audioEngine } from '../services/audioEngine';
import Visualizer from '../components/Visualizer';
import { getProductionAdvice } from '../services/geminiService';
import { storageService } from '../services/storageService';

interface PodcastViewProps {
  settings: AudioSettings;
}

const PodcastView: React.FC<PodcastViewProps> = ({ settings }) => {
  const [recordingState, setRecordingState] = useState<RecordingState>({ isRecording: false, elapsedTime: 0, isPaused: false });
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const timerRef = useRef<number>();

  useEffect(() => {
    fetchAiAdvice();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const fetchAiAdvice = async () => {
    const advice = await getProductionAdvice('Podcast', 'clear dialogue for broadcasting');
    setAiAdvice(advice);
  };

  const startPodcastRecording = async () => {
    try {
      await audioEngine.startRecording({
        ...settings,
        noiseSuppression: true,
        echoCancellation: true,
        autoGainControl: true
      });
      
      setRecordingState({ isRecording: true, elapsedTime: 0, isPaused: false });
      timerRef.current = window.setInterval(() => {
        setRecordingState(prev => ({ ...prev, elapsedTime: prev.elapsedTime + 1 }));
      }, 1000);
    } catch (err) {
      console.error("Podcast recording failed", err);
      alert("Microphone access is required.");
    }
  };

  const stopPodcastRecording = async () => {
    const finalDuration = recordingState.elapsedTime;
    if (timerRef.current) clearInterval(timerRef.current);
    const blob = await audioEngine.stopRecording();
    storageService.saveRecording(blob, finalDuration, AppMode.PODCAST, 'Podcast_Session');
    
    setRecordingState({ isRecording: false, elapsedTime: 0, isPaused: false });
    alert("Podcast saved to Vault!");
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours > 0 ? hours + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="text-center pt-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-500 text-[10px] font-bold uppercase tracking-widest mb-4">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          Voice Shield Active
        </div>
        <h2 className="text-2xl font-bold">Broadcast Studio</h2>
        <p className="text-slate-500 text-sm mt-1">Noise cancellation is enabled by default.</p>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center gap-10">
        <div className="w-full">
           <Visualizer analyzer={audioEngine.getAnalyzer()} isRecording={recordingState.isRecording} color="#10b981" />
        </div>

        <div className="text-center">
          <div className="text-6xl font-mono font-bold tracking-tight mb-4">
            {formatTime(recordingState.elapsedTime)}
          </div>
          
          {!recordingState.isRecording ? (
            <button 
              onClick={startPodcastRecording}
              className="w-24 h-24 rounded-full bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)] transition-all active:scale-90"
            >
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
            </button>
          ) : (
            <button 
              onClick={stopPodcastRecording}
              className="w-24 h-24 rounded-full bg-white flex items-center justify-center shadow-lg transition-all active:scale-90"
            >
              <div className="w-8 h-8 bg-black rounded-md"></div>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
          <div className="text-emerald-400 text-xl mb-1">✓</div>
          <div className="text-[10px] font-bold uppercase text-slate-500 mb-1">Acoustic Guard</div>
          <div className="text-xs text-slate-400">Background hum removed automatically.</div>
        </div>
        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
          <div className="text-emerald-400 text-xl mb-1">✓</div>
          <div className="text-[10px] font-bold uppercase text-slate-500 mb-1">Auto Leveling</div>
          <div className="text-xs text-slate-400">Consistent voice gain regardless of distance.</div>
        </div>
      </div>

      {aiAdvice && (
        <div className="bg-emerald-900/20 border border-emerald-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            <span className="text-[10px] font-bold uppercase text-emerald-400 tracking-wider">Voice Coach AI</span>
          </div>
          <p className="text-[11px] text-slate-300 italic">{aiAdvice}</p>
        </div>
      )}
    </div>
  );
};

export default PodcastView;
