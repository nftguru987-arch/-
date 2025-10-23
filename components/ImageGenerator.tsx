import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";

type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

const aspectRatios: AspectRatio[] = ["1:1", "16:9", "9:16", "4:3", "3:4"];

const ImageGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setError('');
    setImageUrl('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: aspectRatio,
        },
      });
      const base64ImageBytes = response.generatedImages[0].image.imageBytes;
      setImageUrl(`data:image/jpeg;base64,${base64ImageBytes}`);
    } catch (err) {
      console.error("Image Generation Error:", err);
      setError('Failed to generate image. Please try a different prompt.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-2 animate-fadeIn">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-text-main">Image Generator</h2>
        <p className="text-text-secondary">Create stunning visuals with Imagen 4. Describe what you want to see.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-2 mb-4">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., A cinematic shot of a raccoon astronaut on Mars"
          className="w-full bg-card border border-border rounded-lg p-3 text-text-main placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
          disabled={isLoading}
        />
        <select
          value={aspectRatio}
          onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
          className="bg-card border border-border rounded-lg p-3 text-text-main focus:outline-none focus:ring-2 focus:ring-primary"
          disabled={isLoading}
        >
          {aspectRatios.map(ar => <option key={ar} value={ar}>{ar}</option>)}
        </select>
        <button
          onClick={handleSubmit}
          disabled={isLoading || !prompt.trim()}
          className="bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-hover disabled:bg-gray-500 transition-colors"
        >
          {isLoading ? 'Generating...' : 'Generate'}
        </button>
      </div>

      <div className="flex-grow flex items-center justify-center bg-card rounded-lg border border-border p-4">
        {isLoading && <div className="animate-pulse text-text-secondary">Creating your masterpiece...</div>}
        {error && <p className="text-red-400">{error}</p>}
        {imageUrl && <img src={imageUrl} alt={prompt} className="max-h-full max-w-full object-contain rounded-md" />}
        {!isLoading && !imageUrl && !error && <p className="text-text-secondary">Your generated image will appear here.</p>}
      </div>
    </div>
  );
};

export default ImageGenerator;
