
import React from 'react';
import { SavedRecording, AppMode } from '../types';
import { storageService } from '../services/storageService';

interface HomeViewProps {
  recordings: SavedRecording[];
  onStartStudio: () => void;
  onStartPodcast: () => void;
  onStartConversation: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ recordings, onStartStudio, onStartPodcast, onStartConversation }) => {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDownload = (rec: SavedRecording) => {
    const a = document.createElement('a');
    a.href = rec.url;
    a.download = `${rec.name}.webm`;
    a.click();
  };

  return (
    <div className="flex flex-col gap-6 pt-4">
      <div className="bg-gradient-to-br from-blue-600 to-indigo-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-2">Welcome to DROID</h2>
          <p className="text-blue-100 text-sm opacity-90 leading-relaxed">Your professional studio in your pocket. Capture high-fidelity audio with low-latency monitoring.</p>
        </div>
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      <div className="grid gap-4">
        <button 
          onClick={onStartStudio}
          className="group relative flex flex-col items-start p-5 bg-slate-900 border border-slate-800 rounded-xl hover:border-blue-500 transition-all duration-300"
        >
          <div className="flex justify-between w-full mb-3">
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
            </div>
            <div className="text-[10px] font-mono text-slate-500 group-hover:text-blue-400 transition-colors uppercase pt-1">Pro Studio Engine</div>
          </div>
          <h3 className="text-lg font-bold mb-1">Studio Mode</h3>
          <p className="text-slate-400 text-sm">Upload beats and record layered vocals with precision synchronization.</p>
        </button>

        <button 
          onClick={onStartConversation}
          className="group relative flex flex-col items-start p-5 bg-slate-900 border border-slate-800 rounded-xl hover:border-violet-500 transition-all duration-300"
        >
          <div className="flex justify-between w-full mb-3">
            <div className="p-2 bg-violet-500/10 rounded-lg text-violet-500">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <div className="text-[10px] font-mono text-slate-500 group-hover:text-violet-400 transition-colors uppercase pt-1">Gemini Live API</div>
          </div>
          <h3 className="text-lg font-bold mb-1">Live AI Chat</h3>
          <p className="text-slate-400 text-sm">Have a real-time voice conversation with Gemini 2.5 Native Audio.</p>
        </button>

        <button 
          onClick={onStartPodcast}
          className="group relative flex flex-col items-start p-5 bg-slate-900 border border-slate-800 rounded-xl hover:border-emerald-500 transition-all duration-300"
        >
          <div className="flex justify-between w-full mb-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
            </div>
            <div className="text-[10px] font-mono text-slate-500 group-hover:text-emerald-400 transition-colors uppercase pt-1">AI Voice Guard</div>
          </div>
          <h3 className="text-lg font-bold mb-1">Podcast Mode</h3>
          <p className="text-slate-400 text-sm">One-tap recording with powerful noise cancellation and echo suppression.</p>
        </button>
      </div>

      <div className="mt-4 p-4 bg-slate-900/40 border border-slate-800 rounded-xl">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Vault: Recent Records</h4>
        <div className="flex flex-col gap-3">
          {recordings.length === 0 ? (
            <div className="text-center py-6 text-slate-600 italic text-sm">No recent recordings found</div>
          ) : (
            recordings.map((rec) => (
              <div key={rec.id} className="bg-slate-900 border border-slate-800 rounded-lg p-3 flex items-center justify-between group">
                <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-lg ${rec.mode === AppMode.STUDIO ? 'bg-blue-500/10 text-blue-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM2 10a8 8 0 1116 0 8 8 0 01-16 0z" clipRule="evenodd" /></svg>
                   </div>
                   <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-200">{rec.name}</span>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">{formatDuration(rec.duration)} • {(rec.size / 1024 / 1024).toFixed(2)} MB</span>
                   </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button 
                    onClick={() => handleDownload(rec)}
                    className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
                    title="Download"
                   >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                   </button>
                   <button 
                    onClick={() => storageService.deleteRecording(rec.id)}
                    className="p-1.5 hover:bg-red-500/10 rounded text-slate-400 hover:text-red-400"
                    title="Delete"
                   >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                   </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default HomeView;
