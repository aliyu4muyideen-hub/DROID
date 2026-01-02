
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import { AppMode, AudioSettings, SavedRecording } from './types';
import StudioView from './views/StudioView';
import PodcastView from './views/PodcastView';
import ConversationView from './views/ConversationView';
import HomeView from './views/HomeView';
import SettingsView from './views/SettingsView';
import { storageService } from './services/storageService';

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<AppMode>(AppMode.HOME);
  const [recordings, setRecordings] = useState<SavedRecording[]>(storageService.getRecordings());
  const [settings, setSettings] = useState<AudioSettings>({
    sampleRate: 44100,
    noiseSuppression: true,
    echoCancellation: true,
    autoGainControl: true,
    monitorVolume: 0.8,
    micGain: 1.0,
  });

  useEffect(() => {
    return storageService.subscribe(() => {
      setRecordings(storageService.getRecordings());
    });
  }, []);

  const renderContent = () => {
    switch (activeMode) {
      case AppMode.STUDIO:
        return <StudioView settings={settings} />;
      case AppMode.PODCAST:
        return <PodcastView settings={settings} />;
      case AppMode.CONVERSATION:
        return <ConversationView />;
      case AppMode.SETTINGS:
        return <SettingsView settings={settings} onSettingsChange={setSettings} />;
      case AppMode.HOME:
      default:
        return (
          <HomeView 
            recordings={recordings}
            onStartStudio={() => setActiveMode(AppMode.STUDIO)} 
            onStartPodcast={() => setActiveMode(AppMode.PODCAST)} 
            onStartConversation={() => setActiveMode(AppMode.CONVERSATION)}
          />
        );
    }
  };

  return (
    <Layout activeMode={activeMode} onNavigate={setActiveMode}>
      {renderContent()}
    </Layout>
  );
};

export default App;
