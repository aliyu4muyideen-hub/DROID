
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

// Audio Helpers
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const ConversationView: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcriptions, setTranscriptions] = useState<{ type: 'user' | 'model', text: string }[]>([]);
  const [status, setStatus] = useState<string>('Ready to talk');

  const sessionRef = useRef<any>(null);
  const audioContextsRef = useRef<{ input: AudioContext, output: AudioContext } | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);
  const transcriptionsRef = useRef({ input: '', output: '' });

  const cleanup = () => {
    if (sessionRef.current) {
      sessionRef.current.close?.();
      sessionRef.current = null;
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
    setIsActive(false);
    setStatus('Ready to talk');
  };

  const startConversation = async () => {
    try {
      setStatus('Connecting...');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextsRef.current = { input: inputCtx, output: outputCtx };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setStatus('Listening...');
            
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Transcription
            if (message.serverContent?.inputTranscription) {
              transcriptionsRef.current.input += message.serverContent.inputTranscription.text;
            }
            if (message.serverContent?.outputTranscription) {
              transcriptionsRef.current.output += message.serverContent.outputTranscription.text;
            }
            if (message.serverContent?.turnComplete) {
              if (transcriptionsRef.current.input || transcriptionsRef.current.output) {
                setTranscriptions(prev => [
                  ...prev,
                  ...(transcriptionsRef.current.input ? [{ type: 'user' as const, text: transcriptionsRef.current.input }] : []),
                  ...(transcriptionsRef.current.output ? [{ type: 'model' as const, text: transcriptionsRef.current.output }] : [])
                ]);
                transcriptionsRef.current = { input: '', output: '' };
              }
            }

            // Handle Audio Data
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              const outCtx = audioContextsRef.current!.output;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              
              const audioBuffer = await decodeAudioData(decode(base64Audio), outCtx, 24000, 1);
              const source = outCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outCtx.destination);
              
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
              });
              
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
              setStatus('AI Speaking...');
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setStatus('Listening...');
            }
          },
          onerror: (e) => {
            console.error('Live API Error:', e);
            cleanup();
          },
          onclose: () => {
            cleanup();
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: 'You are DROID, a helpful and professional audio engineering assistant. Talk naturally, be concise, and help users with music production or podcasting questions.',
        },
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to start conversation:', err);
      setStatus('Failed to connect');
    }
  };

  const toggleSession = () => {
    if (isActive) cleanup();
    else startConversation();
  };

  useEffect(() => {
    return cleanup;
  }, []);

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="text-center pt-4">
        <h2 className="text-2xl font-bold tracking-tight text-violet-400">Live AI Chat</h2>
        <p className="text-slate-500 text-xs mt-1 uppercase tracking-widest font-mono">{status}</p>
      </div>

      {/* AI Visualizer Orb */}
      <div className="flex-1 flex flex-col justify-center items-center">
        <div className={`relative w-48 h-48 rounded-full flex items-center justify-center transition-all duration-700 ${isActive ? 'bg-violet-600/20 scale-110 shadow-[0_0_60px_rgba(139,92,246,0.3)]' : 'bg-slate-900 shadow-none'}`}>
          <div className={`w-32 h-32 rounded-full border-4 border-violet-500/30 flex items-center justify-center transition-all ${isActive ? 'animate-pulse' : ''}`}>
             <div className={`w-24 h-24 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center ${isActive ? 'animate-bounce' : 'opacity-40'}`}>
                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             </div>
          </div>
          {/* Animated rings when active */}
          {isActive && (
            <>
              <div className="absolute inset-0 rounded-full border border-violet-500 animate-ping opacity-20"></div>
              <div className="absolute inset-0 rounded-full border border-violet-400 animate-pulse opacity-10" style={{ animationDelay: '500ms' }}></div>
            </>
          )}
        </div>
      </div>

      {/* Transcriptions */}
      <div className="h-40 overflow-y-auto bg-slate-900/40 rounded-xl border border-slate-800 p-3 flex flex-col gap-2 mask-linear-gradient">
        {transcriptions.length === 0 ? (
          <div className="text-center text-slate-600 text-[10px] uppercase font-mono py-10">Start session to see transcriptions</div>
        ) : (
          transcriptions.map((t, i) => (
            <div key={i} className={`flex ${t.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-3 py-1.5 text-xs ${t.type === 'user' ? 'bg-slate-800 text-slate-300' : 'bg-violet-600/20 text-violet-200 border border-violet-500/20'}`}>
                {t.text}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Control Button */}
      <div className="pb-4 flex justify-center">
        <button 
          onClick={toggleSession}
          className={`px-10 py-4 rounded-full font-bold uppercase tracking-widest text-sm transition-all active:scale-95 flex items-center gap-3 ${isActive ? 'bg-slate-100 text-slate-900' : 'bg-violet-600 text-white shadow-[0_4px_20px_rgba(139,92,246,0.4)]'}`}
        >
          {isActive ? (
            <>
              <div className="w-3 h-3 bg-red-600 rounded-sm"></div>
              End Conversation
            </>
          ) : (
            <>
              <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
              Start Conversation
            </>
          )}
        </button>
      </div>

      <div className="text-[9px] text-center text-slate-600 uppercase tracking-tighter">
        Powered by Gemini 2.5 Native Audio Engine
      </div>
    </div>
  );
};

export default ConversationView;
