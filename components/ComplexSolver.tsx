import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";

const ComplexSolver = () => {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setError('');
    setResponse('');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 32768 }
        }
      });
      setResponse(result.text);
    } catch (err) {
      console.error("Complex Solver Error:", err);
      setError('An error occurred. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-2 animate-fadeIn">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-text-main">Complex Solver</h2>
        <p className="text-text-secondary">Using gemini-2.5-pro with max thinking budget for your most complex queries.</p>
      </div>

      <div className="flex flex-col gap-4 flex-grow">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter a complex problem, code request, or detailed question..."
          className="w-full flex-1 bg-card border border-border rounded-lg p-4 text-text-main focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          disabled={isLoading}
        />
        <button
          onClick={handleSubmit}
          disabled={isLoading || !prompt.trim()}
          className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-hover disabled:bg-gray-500 transition-colors"
        >
          {isLoading ? 'Thinking...' : 'Solve'}
        </button>
      </div>

      {(isLoading || response || error) && (
        <div className="mt-6 flex-grow flex-shrink overflow-y-auto bg-card rounded-lg border border-border p-4">
            {isLoading && <div className="animate-pulse text-center text-text-secondary">Gemini is thinking hard...</div>}
            {error && <p className="text-red-400">{error}</p>}
            {response && (
                <pre className="whitespace-pre-wrap text-text-main font-mono text-sm">{response}</pre>
            )}
        </div>
      )}
    </div>
  );
};

export default ComplexSolver;
