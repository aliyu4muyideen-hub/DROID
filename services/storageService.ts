
import { SavedRecording, AppMode } from '../types';

class StorageService {
  private recordings: SavedRecording[] = [];
  private listeners: (() => void)[] = [];

  getRecordings(): SavedRecording[] {
    return [...this.recordings].sort((a, b) => b.timestamp - a.timestamp);
  }

  saveRecording(blob: Blob, duration: number, mode: AppMode, namePrefix: string): SavedRecording {
    const id = Math.random().toString(36).substr(2, 9);
    const timestamp = Date.now();
    const url = URL.createObjectURL(blob);
    
    const newRecording: SavedRecording = {
      id,
      name: `${namePrefix}_${new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      url,
      timestamp,
      duration,
      mode,
      size: blob.size
    };

    this.recordings.push(newRecording);
    this.notify();
    return newRecording;
  }

  deleteRecording(id: string) {
    const recording = this.recordings.find(r => r.id === id);
    if (recording) {
      URL.revokeObjectURL(recording.url);
      this.recordings = this.recordings.filter(r => r.id !== id);
      this.notify();
    }
  }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }
}

export const storageService = new StorageService();
