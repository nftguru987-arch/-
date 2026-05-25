import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';

const SUPPORTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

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

const QUICK_ACTIONS = [
  'Enhance lighting and sharpness',
  'Remove background and keep subject',
  'Turn this into a cinematic portrait',
  'Add a soft vintage film look',
];

const ImageStudio = () => {
  const [mode, setMode] = useState<Mode>('edit');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [showApiKeyNotice, setShowApiKeyNotice] = useState(true);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasValidApiKey = useMemo(() => apiKey.trim().length > 0, [apiKey]);

  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  const applySelectedFile = (file: File) => {
    if (!SUPPORTED_MIME_TYPES.includes(file.type)) {
      setError('Unsupported file type. Please upload JPEG, PNG, or WebP.');
      return;
    }

    if (imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }

    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    setResult('');
    setError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      applySelectedFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      applySelectedFile(file);
    }
  };

  const handleSubmit = async () => {
    if (!imageFile || !prompt.trim() || !hasValidApiKey) return;
    setIsLoading(true);
    setError('');
    setResult('');

    try {
      const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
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
      } else {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [imagePart, { text: prompt }] },
          config: { responseModalities: [Modality.IMAGE] },
        });
        const editedImagePart = response.candidates?.[0]?.content.parts.find((p) => p.inlineData);
        if (editedImagePart?.inlineData) {
          const base64ImageBytes = editedImagePart.inlineData.data;
          setResult(`data:${editedImagePart.inlineData.mimeType};base64,${base64ImageBytes}`);
        } else {
          throw new Error('No image was returned from the edit operation.');
        }
      }
    } catch (err) {
      console.error('Image Studio Error:', err);
      setError('An error occurred. Confirm your Gemini API key and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-2 animate-fadeIn gap-4">
      <div>
        <h2 className="text-2xl font-bold text-text-main">Nano Banana Web</h2>
        <p className="text-text-secondary">Powered by Gemini 2.5 Flash image editing workflow.</p>
      </div>

      <div className="bg-card border border-border rounded-lg p-4">
        {showApiKeyNotice && (
          <div className="relative">
            <button
              onClick={() => setShowApiKeyNotice(false)}
              className="absolute top-0 right-0 text-text-secondary hover:text-text-main"
              aria-label="Dismiss API key notice"
            >
              ×
            </button>
            <h3 className="font-semibold text-text-main pr-6">API KEY REQUIRED</h3>
            <p className="text-sm text-text-secondary mt-1">
              To use Nano Banana Web, select a valid key linked to a Gemini 2.5 Flash project in Google AI Studio.
            </p>
          </div>
        )}
        <div className={showApiKeyNotice ? 'mt-3' : ''}>
          <label htmlFor="gemini-api-key" className="block text-sm font-medium text-text-secondary mb-2">
            API key (Gemini free version)
          </label>
          <input
            id="gemini-api-key"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste API key"
            className="w-full bg-background border border-border rounded-lg p-3 text-text-main placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
            autoComplete="off"
          />
        </div>
      </div>

      <div className="flex justify-center gap-2 p-2 bg-card rounded-full border border-border w-max mx-auto">
        <button onClick={() => setMode('edit')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${mode === 'edit' ? 'bg-primary text-white' : 'text-text-secondary'}`}>Magic Editor</button>
        <button onClick={() => setMode('analyze')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${mode === 'analyze' ? 'bg-primary text-white' : 'text-text-secondary'}`}>Advanced Settings</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow min-h-0">
        <div className="flex flex-col gap-4 min-h-0">
          <div
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragActive(true);
            }}
            onDragLeave={() => setIsDragActive(false)}
            className={`min-h-[280px] flex-grow flex items-center justify-center bg-card border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
              isDragActive ? 'border-primary' : 'border-border hover:border-primary'
            }`}
          >
            {imageUrl ? (
              <img src={imageUrl} alt="Upload" className="max-h-full max-w-full object-contain rounded-md p-2" />
            ) : (
              <div className="text-center text-text-secondary px-4">
                <p className="font-medium">Upload or Drag Photo</p>
                <p className="text-sm mt-1">Supports JPEG, PNG, WebP. High resolution images will be optimized for editing.</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept={SUPPORTED_MIME_TYPES.join(',')} />
          </div>

          {imageFile && (
            <>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe how you want to change the image."
                className="w-full min-h-[90px] bg-card border border-border rounded-lg p-3 text-text-main placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={isLoading}
              />

              <div className="flex flex-wrap gap-2">
                {QUICK_ACTIONS.map((action) => (
                  <button
                    key={action}
                    type="button"
                    className="text-xs px-3 py-2 rounded-full bg-card border border-border text-text-secondary hover:text-text-main"
                    onClick={() => setPrompt(action)}
                    disabled={isLoading}
                  >
                    {action}
                  </button>
                ))}
              </div>

              <button
                onClick={handleSubmit}
                disabled={isLoading || !prompt.trim() || !hasValidApiKey}
                className="bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-hover disabled:bg-gray-500 transition-colors"
              >
                {isLoading ? 'Processing...' : mode === 'analyze' ? 'Generate Analysis' : 'Generate Edit'}
              </button>
            </>
          )}
        </div>

        <div className="bg-card rounded-lg border border-border p-4 flex items-center justify-center min-h-[280px]">
          {isLoading && <div className="animate-pulse text-text-secondary">Processing...</div>}
          {error && <p className="text-red-400">{error}</p>}
          {result && (mode === 'analyze' ? <p className="whitespace-pre-wrap text-text-main">{result}</p> : <img src={result} alt="Edited result" className="max-h-full max-w-full object-contain rounded-md" />)}
          {!isLoading && !result && !error && <p className="text-text-secondary text-center">Result preview appears here.</p>}
        </div>
      </div>
    </div>
  );
};

export default ImageStudio;
