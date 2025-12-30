
export enum AppMode {
  HOME = 'HOME',
  STUDIO = 'STUDIO',
  PODCAST = 'PODCAST',
  SETTINGS = 'SETTINGS'
}

export interface AudioTrack {
  id: string;
  name: string;
  blob: Blob;
  url: string;
  type: 'vocal' | 'beat';
  duration: number;
}

export interface RecordingState {
  isRecording: boolean;
  elapsedTime: number;
  isPaused: boolean;
}

export interface AudioSettings {
  sampleRate: number;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  autoGainControl: boolean;
  monitorVolume: number;
  micGain: number;
}
