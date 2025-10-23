import React, { useState, useRef } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";

// Audio Decoding Helpers
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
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


const TextToSpeech = () => {
  const [text, setText] = useState('Hello, world! Welcome to the Gemini AI Studio.');
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState('');
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setIsLoading(true);
    setError('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
          },
        },
      });
      
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        throw new Error("No audio data returned from API.");
      }

      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const audioContext = audioContextRef.current;
      
      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        audioContext,
        24000,
        1,
      );
      
      if (audioSourceRef.current) {
        audioSourceRef.current.stop();
      }

      const source = audioContext.createBufferSource();
      audioSourceRef.current = source;
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.onended = () => setIsPlaying(false);
      source.start();
      setIsPlaying(true);

    } catch (err) {
      console.error("TTS Error:", err);
      setError('Failed to generate or play audio.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-2 animate-fadeIn">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-text-main">Text to Speech</h2>
        <p className="text-text-secondary">Convert text into natural-sounding speech.</p>
      </div>

      <div className="flex flex-col gap-4 flex-grow">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter text to convert to speech..."
          className="w-full flex-1 bg-card border border-border rounded-lg p-4 text-text-main focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          disabled={isLoading || isPlaying}
        />
        <button
          onClick={handleSubmit}
          disabled={isLoading || !text.trim() || isPlaying}
          className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-hover disabled:bg-gray-500 transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? 'Generating...' : (isPlaying ? 'Playing...' : 'Speak')}
        </button>
        {error && <p className="text-red-400 text-center">{error}</p>}
      </div>
    </div>
  );
};

export default TextToSpeech;
