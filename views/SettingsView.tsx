
import React from 'react';
import { AudioSettings } from '../types';

interface SettingsViewProps {
  settings: AudioSettings;
  onSettingsChange: (settings: AudioSettings) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSettingsChange }) => {
  const toggleSetting = (key: keyof AudioSettings) => {
    onSettingsChange({
      ...settings,
      [key]: !settings[key]
    });
  };

  return (
    <div className="flex flex-col gap-6 pt-4">
      <h2 className="text-xl font-bold">Studio Settings</h2>
      
      <div className="flex flex-col gap-1">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Hardware & Signal</h3>
        <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800">
          <div className="p-4 flex justify-between items-center">
            <div>
              <div className="text-sm font-medium">Sample Rate</div>
              <div className="text-[10px] text-slate-500 uppercase font-mono tracking-tighter">High fidelity export quality</div>
            </div>
            <span className="text-xs font-mono text-blue-500">44.1 kHz</span>
          </div>
          <div className="p-4 flex justify-between items-center">
            <div>
              <div className="text-sm font-medium">Recording Format</div>
              <div className="text-[10px] text-slate-500 uppercase font-mono tracking-tighter">Lossless PCM encoded</div>
            </div>
            <span className="text-xs font-mono text-blue-500">WAV / MP3</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Voice Enhancement</h3>
        <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800">
          <SettingToggle 
            label="Noise Suppression" 
            desc="Eliminate background hum and air conditioner noise" 
            active={settings.noiseSuppression} 
            onToggle={() => toggleSetting('noiseSuppression')} 
          />
          <SettingToggle 
            label="Echo Cancellation" 
            desc="Prevents loopback feedback from speakers/headphones" 
            active={settings.echoCancellation} 
            onToggle={() => toggleSetting('echoCancellation')} 
          />
          <SettingToggle 
            label="Auto Gain Control" 
            desc="Normalizes volume levels automatically" 
            active={settings.autoGainControl} 
            onToggle={() => toggleSetting('autoGainControl')} 
          />
        </div>
      </div>

      <div className="mt-4 p-4 rounded-xl border border-slate-800 bg-slate-900/30">
        <div className="text-[10px] font-bold text-slate-500 uppercase mb-2">System Info</div>
        <div className="flex flex-col gap-1 font-mono text-[10px] text-slate-600">
          <div>DEVICE: DROID MOBILE v1.0</div>
          <div>API_ACCESS: GEMINI-3-FLASH</div>
          <div>ENGINE: WEB_AUDIO_API_CORE</div>
        </div>
      </div>
    </div>
  );
};

const SettingToggle: React.FC<{ label: string, desc: string, active: boolean, onToggle: () => void }> = ({ label, desc, active, onToggle }) => (
  <div className="p-4 flex justify-between items-center">
    <div className="flex-1 pr-4">
      <div className="text-sm font-medium">{label}</div>
      <div className="text-[10px] text-slate-500 leading-tight">{desc}</div>
    </div>
    <button 
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${active ? 'bg-blue-600' : 'bg-slate-700'}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${active ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  </div>
);

export default SettingsView;
