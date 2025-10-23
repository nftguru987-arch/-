import React, { useState, useRef } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        if (typeof reader.result === 'string') {
            resolve(reader.result.split(',')[1]);
        } else {
            reject('Failed to read blob as base64 string');
        }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

type Mode = 'analyze' | 'edit';

const ImageStudio = () => {
  const [mode, setMode] = useState<Mode>('analyze');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImageUrl(URL.createObjectURL(file));
      setResult('');
      setError('');
    }
  };

  const handleSubmit = async () => {
    if (!imageFile || !prompt.trim()) return;
    setIsLoading(true);
    setError('');
    setResult('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const base64Data = await blobToBase64(imageFile);
      const imagePart = {
        inlineData: {
          data: base64Data,
          mimeType: imageFile.type,
        },
      };

      if (mode === 'analyze') {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: { parts: [imagePart, { text: prompt }] },
        });
        setResult(response.text);
      } else { // edit mode
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [imagePart, { text: prompt }] },
          config: { responseModalities: [Modality.IMAGE] },
        });
        const editedImagePart = response.candidates?.[0]?.content.parts.find(p => p.inlineData);
        if (editedImagePart?.inlineData) {
          const base64ImageBytes = editedImagePart.inlineData.data;
          setResult(`data:${editedImagePart.inlineData.mimeType};base64,${base64ImageBytes}`);
        } else {
            throw new Error('No image was returned from the edit operation.');
        }
      }
    } catch (err) {
      console.error("Image Studio Error:", err);
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-2 animate-fadeIn">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-text-main">Image Studio</h2>
        <p className="text-text-secondary">Upload an image to analyze its content or edit it with a prompt.</p>
      </div>

      <div className="flex justify-center gap-2 mb-4 p-2 bg-card rounded-full border border-border w-max mx-auto">
        <button onClick={() => setMode('analyze')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${mode === 'analyze' ? 'bg-primary text-white' : 'text-text-secondary'}`}>Analyze</button>
        <button onClick={() => setMode('edit')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${mode === 'edit' ? 'bg-primary text-white' : 'text-text-secondary'}`}>Edit</button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
        <div className="flex flex-col gap-4">
            <div onClick={() => fileInputRef.current?.click()} className="flex-grow flex items-center justify-center bg-card border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
            {imageUrl ? (
                <img src={imageUrl} alt="Upload" className="max-h-full max-w-full object-contain rounded-md p-2"/>
            ) : (
                <div className="text-center text-text-secondary">
                    <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
                    <p>Click to upload an image</p>
                </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>

            {imageFile && (
                <>
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={mode === 'analyze' ? "e.g., What is in this image?" : "e.g., Add a retro filter"}
                    className="w-full bg-card border border-border rounded-lg p-3 text-text-main placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                    disabled={isLoading}
                />
                <button
                    onClick={handleSubmit}
                    disabled={isLoading || !prompt.trim()}
                    className="bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-hover disabled:bg-gray-500 transition-colors"
                >
                    {isLoading ? 'Processing...' : (mode === 'analyze' ? 'Analyze' : 'Edit Image')}
                </button>
                </>
            )}
        </div>
        
        <div className="bg-card rounded-lg border border-border p-4 flex items-center justify-center">
             {isLoading && <div className="animate-pulse text-text-secondary">Gemini is working its magic...</div>}
             {error && <p className="text-red-400">{error}</p>}
             {result && (
                mode === 'analyze' ? (
                    <p className="whitespace-pre-wrap text-text-main">{result}</p>
                ) : (
                    <img src={result} alt="Edited result" className="max-h-full max-w-full object-contain rounded-md"/>
                )
             )}
             {!isLoading && !result && !error && <p className="text-text-secondary text-center">Your result will appear here.</p>}
        </div>
      </div>
    </div>
  );
};

export default ImageStudio;
