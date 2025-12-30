
import { AudioSettings } from '../types';

export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private analyzer: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;

  async init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 44100,
      });
    }
  }

  async startRecording(settings: AudioSettings): Promise<void> {
    await this.init();
    
    const constraints = {
      audio: {
        echoCancellation: settings.echoCancellation,
        noiseSuppression: settings.noiseSuppression,
        autoGainControl: settings.autoGainControl,
        channelCount: 1, // Mono for vocals
      }
    };

    this.mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
    
    // Setup analysis nodes
    const source = this.audioContext!.createMediaStreamSource(this.mediaStream);
    this.analyzer = this.audioContext!.createAnalyser();
    this.gainNode = this.audioContext!.createGain();
    
    this.gainNode.gain.value = settings.micGain;
    source.connect(this.gainNode);
    this.gainNode.connect(this.analyzer);

    // If monitoring is on, we'd connect to destination here, but usually avoid for latency feedback loops
    // this.analyzer.connect(this.audioContext!.destination);

    this.chunks = [];
    this.mediaRecorder = new MediaRecorder(this.mediaStream, {
      mimeType: 'audio/webm;codecs=opus' // Browser standard, can convert to WAV on export
    });

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };

    this.mediaRecorder.start(100);
  }

  stopRecording(): Promise<Blob> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder) return resolve(new Blob());

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: 'audio/webm' });
        this.mediaStream?.getTracks().forEach(track => track.stop());
        resolve(blob);
      };

      this.mediaRecorder.stop();
    });
  }

  getAnalyzer(): AnalyserNode | null {
    return this.analyzer;
  }

  getAudioContext(): AudioContext | null {
    return this.audioContext;
  }
}

export const audioEngine = new AudioEngine();
