
import React from 'react';

interface HomeViewProps {
  onStartStudio: () => void;
  onStartPodcast: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ onStartStudio, onStartPodcast }) => {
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
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Recent Records</h4>
        <div className="flex flex-col gap-2">
          <div className="text-center py-6 text-slate-600 italic text-sm">No recent recordings found</div>
        </div>
      </div>
    </div>
  );
};

export default HomeView;
