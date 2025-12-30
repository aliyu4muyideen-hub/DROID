
import React, { useState, useEffect, useRef } from 'react';
import { AudioSettings, RecordingState } from '../types';
import { audioEngine } from '../services/audioEngine';
import Visualizer from '../components/Visualizer';
import { getProductionAdvice } from '../services/geminiService';

interface StudioViewProps {
  settings: AudioSettings;
}

const StudioView: React.FC<StudioViewProps> = ({ settings }) => {
  const [recordingState, setRecordingState] = useState<RecordingState>({ isRecording: false, elapsedTime: 0, isPaused: false });
  const [beatFile, setBeatFile] = useState<File | null>(null);
  const [beatUrl, setBeatUrl] = useState<string | null>(null);
  const [beatVolume, setBeatVolume] = useState(0.5);
  const [micGain, setMicGain] = useState(1.0);
  const [countdown, setCountdown] = useState(0);
  const [aiAdvice, setAiAdvice] = useState<string>('');
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const timerRef = useRef<number>();

  useEffect(() => {
    fetchAiAdvice();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const fetchAiAdvice = async () => {
    const advice = await getProductionAdvice('Studio', 'vocals over a beat');
    setAiAdvice(advice);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBeatFile(file);
      setBeatUrl(URL.createObjectURL(file));
    }
  };

  const startStudioRecording = async () => {
    // Countdown logic
    setCountdown(3);
    const countInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countInterval);
          executeRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const executeRecording = async () => {
    try {
      await audioEngine.startRecording({
        ...settings,
        micGain: micGain
      });
      
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }

      setRecordingState({ isRecording: true, elapsedTime: 0, isPaused: false });
      
      timerRef.current = window.setInterval(() => {
        setRecordingState(prev => ({ ...prev, elapsedTime: prev.elapsedTime + 1 }));
      }, 1000);
    } catch (err) {
      console.error("Recording failed", err);
      alert("Please ensure microphone access is granted.");
    }
  };

  const stopStudioRecording = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    
    const blob = await audioEngine.stopRecording();
    setRecordingState({ isRecording: false, elapsedTime: 0, isPaused: false });
    
    // In a real app, we'd save this blob
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DROID_Studio_${Date.now()}.webm`;
    // a.click(); // Optional auto-download
    alert("Recording saved to memory. (Vocal track only)");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Beat Upload Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-widest flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
          Track 1: Master Beat
        </h3>
        {!beatFile ? (
          <div className="flex flex-col items-center justify-center py-6 border-2 border-dashed border-slate-800 rounded-lg group hover:border-blue-500/50 transition-colors">
            <label className="cursor-pointer text-center">
              <span className="block text-2xl mb-2">📁</span>
              <span className="text-sm font-medium text-slate-400 group-hover:text-blue-400">Tap to Upload Beat (MP3/WAV)</span>
              <input type="file" className="hidden" accept="audio/*" onChange={handleFileChange} />
            </label>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between bg-slate-800/50 p-3 rounded-lg">
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold truncate">{beatFile.name}</span>
                <span className="text-[10px] text-slate-500 uppercase font-mono">{(beatFile.size / 1024 / 1024).toFixed(2)} MB</span>
              </div>
              <button onClick={() => { setBeatFile(null); setBeatUrl(null); }} className="text-slate-500 hover:text-red-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {beatUrl && <audio ref={audioRef} src={beatUrl} hidden />}
          </div>
        )}
      </div>

      {/* Visualizer & Recording Display */}
      <div className="flex-1 flex flex-col justify-center items-center gap-6 py-4">
        <Visualizer analyzer={audioEngine.getAnalyzer()} isRecording={recordingState.isRecording} />
        
        <div className="text-center">
          <div className="text-5xl font-mono font-bold tracking-tighter text-white mb-2">
            {countdown > 0 ? countdown : formatTime(recordingState.elapsedTime)}
          </div>
          <div className="text-[10px] uppercase tracking-[0.3em] font-bold text-slate-500">
            {recordingState.isRecording ? 'Session Active' : 'Ready to record'}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] uppercase font-bold text-slate-500">Beat Vol</label>
              <span className="text-[10px] font-mono text-blue-400">{Math.round(beatVolume * 100)}%</span>
            </div>
            <input 
              type="range" min="0" max="1" step="0.01" 
              value={beatVolume} 
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setBeatVolume(val);
                if (audioRef.current) audioRef.current.volume = val;
              }}
              className="accent-blue-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] uppercase font-bold text-slate-500">Mic Gain</label>
              <span className="text-[10px] font-mono text-red-400">{Math.round(micGain * 100)}%</span>
            </div>
            <input 
              type="range" min="0" max="2" step="0.01" 
              value={micGain} 
              onChange={(e) => setMicGain(parseFloat(e.target.value))}
              className="accent-red-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        <div className="flex justify-center pt-2">
          {!recordingState.isRecording ? (
            <button 
              disabled={!beatFile}
              onClick={startStudioRecording}
              className={`w-20 h-20 rounded-full border-4 ${!beatFile ? 'border-slate-800 bg-slate-800 cursor-not-allowed opacity-50' : 'border-red-500/30 bg-red-600 hover:bg-red-500'} flex items-center justify-center shadow-lg transition-all active:scale-90`}
            >
              <div className="w-8 h-8 rounded-full bg-white animate-pulse"></div>
            </button>
          ) : (
            <button 
              onClick={stopStudioRecording}
              className="w-20 h-20 rounded-full border-4 border-slate-800 bg-slate-100 flex items-center justify-center shadow-lg transition-all active:scale-90"
            >
              <div className="w-6 h-6 bg-black rounded-sm"></div>
            </button>
          )}
        </div>
      </div>

      {/* AI Assistant Insight */}
      {aiAdvice && (
        <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            <span className="text-[10px] font-bold uppercase text-blue-400 tracking-wider">Studio Assistant</span>
          </div>
          <p className="text-[11px] text-slate-300 italic">{aiAdvice}</p>
        </div>
      )}
    </div>
  );
};

export default StudioView;
