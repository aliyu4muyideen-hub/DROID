
import React, { useState } from 'react';
import Layout from './components/Layout';
import { AppMode, AudioSettings } from './types';
import StudioView from './views/StudioView';
import PodcastView from './views/PodcastView';
import HomeView from './views/HomeView';
import SettingsView from './views/SettingsView';

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<AppMode>(AppMode.HOME);
  const [settings, setSettings] = useState<AudioSettings>({
    sampleRate: 44100,
    noiseSuppression: true,
    echoCancellation: true,
    autoGainControl: true,
    monitorVolume: 0.8,
    micGain: 1.0,
  });

  const renderContent = () => {
    switch (activeMode) {
      case AppMode.STUDIO:
        return <StudioView settings={settings} />;
      case AppMode.PODCAST:
        return <PodcastView settings={settings} />;
      case AppMode.SETTINGS:
        return <SettingsView settings={settings} onSettingsChange={setSettings} />;
      case AppMode.HOME:
      default:
        return <HomeView onStartStudio={() => setActiveMode(AppMode.STUDIO)} onStartPodcast={() => setActiveMode(AppMode.PODCAST)} />;
    }
  };

  return (
    <Layout activeMode={activeMode} onNavigate={setActiveMode}>
      {renderContent()}
    </Layout>
  );
};

export default App;
