import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { GroundingChunk } from '../types';

interface Location {
  latitude: number;
  longitude: number;
}

const GroundingTool = () => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [groundingChunks, setGroundingChunks] = useState<GroundingChunk[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [location, setLocation] = useState<Location | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (err) => {
          console.warn(`Geolocation error: ${err.message}`);
          setError('Could not get location. Maps grounding may be less accurate.');
        }
      );
    }
  }, []);

  const handleSubmit = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    setError('');
    setResponse('');
    setGroundingChunks([]);

    const useMaps = /nearby|restaurant|cafe|directions|located|places to/i.test(query);
    
    if (useMaps && !location) {
        setError('Location is needed for this query. Please enable location services.');
        setIsLoading(false);
        return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: query,
        config: {
          tools: useMaps ? [{ googleMaps: {} }] : [{ googleSearch: {} }],
          ...(useMaps && location && {
            toolConfig: {
              retrievalConfig: { latLng: location }
            }
          })
        },
      });
      
      setResponse(result.text);
      if (result.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        setGroundingChunks(result.candidates[0].groundingMetadata.groundingChunks as GroundingChunk[]);
      }

    } catch (err) {
      console.error("Grounding Tool Error:", err);
      setError('An error occurred. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-2 animate-fadeIn">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-text-main">Grounding Tool</h2>
        <p className="text-text-secondary">Get up-to-date info using Google Search & Maps. Try "good italian restaurants nearby" or "who won the latest F1 race?".</p>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask a question..."
          className="w-full bg-card border border-border rounded-lg p-3 text-text-main placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
          disabled={isLoading}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        />
        <button
          onClick={handleSubmit}
          disabled={isLoading || !query.trim()}
          className="bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-hover disabled:bg-gray-500 transition-colors"
        >
          {isLoading ? 'Searching...' : 'Ask'}
        </button>
      </div>

      <div className="flex-grow overflow-y-auto bg-card rounded-lg border border-border p-4">
        {isLoading && <div className="animate-pulse text-center text-text-secondary">Searching the web...</div>}
        {error && <p className="text-red-400">{error}</p>}
        {response && <div className="prose prose-invert max-w-none" dangerouslySetInnerHTML={{__html: response.replace(/\n/g, '<br />')}}></div>}
        {groundingChunks.length > 0 && (
          <div className="mt-6 pt-4 border-t border-border">
            <h3 className="font-semibold text-text-main mb-2">Sources:</h3>
            <ul className="list-disc list-inside space-y-1">
              {groundingChunks.map((chunk, index) => {
                const source = chunk.web || chunk.maps;
                if (!source || !source.uri) return null;
                return (
                  <li key={index}>
                    <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                      {source.title || source.uri}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroundingTool;
