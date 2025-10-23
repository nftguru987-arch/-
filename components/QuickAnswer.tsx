import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";

const QuickAnswer = () => {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError('');
    setResponse('');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const result = await ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: prompt,
      });
      setResponse(result.text);
    } catch (err) {
      console.error("Quick Answer Error:", err);
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-2 animate-fadeIn">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-text-main">Quick Answer</h2>
        <p className="text-text-secondary">Powered by gemini-flash-lite-latest for rapid responses.</p>
      </div>

      <form onSubmit={handleSubmit} className="mb-4">
        <div className="relative">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask a quick question..."
            className="w-full bg-card border border-border rounded-lg p-4 pr-16 text-text-main placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white rounded-lg p-2 hover:bg-primary-hover disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
          >
            Ask
          </button>
        </div>
      </form>

      <div className="flex-grow overflow-y-auto bg-card rounded-lg border border-border p-4">
        {isLoading && <div className="animate-pulse text-center text-text-secondary">Getting your answer...</div>}
        {error && <p className="text-red-400">{error}</p>}
        {response && <p className="whitespace-pre-wrap text-text-main">{response}</p>}
        {!isLoading && !response && !error && <p className="text-text-secondary">Your answer will appear here.</p>}
      </div>
    </div>
  );
};

export default QuickAnswer;
