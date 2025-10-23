import React, { useState } from 'react';
import { Tool } from './types';
import ChatBot from './components/ChatBot';
import QuickAnswer from './components/QuickAnswer';
import ImageGenerator from './components/ImageGenerator';
import ImageStudio from './components/ImageStudio';
import ComplexSolver from './components/ComplexSolver';
import GroundingTool from './components/GroundingTool';
import TextToSpeech from './components/TextToSpeech';

const ChatIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
);
const LightningIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
);
const ImageIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
);
const MagicWandIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.25278C12 6.25278 12 2.75 12 2.75C12 2.75 11.1046 3.64543 10.6569 4.09315C9.25626 5.49374 7.3732 7.87474 7.3732 7.87474C7.3732 7.87474 9.08816 8.91184 10.6569 9.34315C12.2256 9.77445 15.25 10.75 15.25 10.75C15.25 10.75 14.3546 9.85457 13.9069 9.40685C12.5063 8.00626 12 6.25278 12 6.25278ZM15.25 10.75L18.25 13.75" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 21L19 7" /></svg>
);
const BrainIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
);
const GlobeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2h8a2 2 0 002-2v-1a2 2 0 012-2h1.945M7.724 14H16.276M12 20.25c.375 0 .75-.012 1.124-.037m-2.248 0c-.374.025-.749.037-1.124.037M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const SpeakerIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
);


const tools = [
  { id: Tool.ChatBot, name: 'Chat Bot', icon: <ChatIcon />, description: 'Engage in a conversation with Gemini.' },
  { id: Tool.QuickAnswer, name: 'Quick Answer', icon: <LightningIcon />, description: 'Get low-latency responses for quick queries.' },
  { id: Tool.ImageGenerator, name: 'Image Generation', icon: <ImageIcon />, description: 'Create high-quality images from text prompts.' },
  { id: Tool.ImageStudio, name: 'Image Studio', icon: <MagicWandIcon />, description: 'Analyze and edit your photos with AI.' },
  { id: Tool.ComplexSolver, name: 'Complex Solver', icon: <BrainIcon />, description: 'Tackle complex problems with enhanced thinking.' },
  { id: Tool.GroundingTool, name: 'Grounding Tool', icon: <GlobeIcon />, description: 'Get up-to-date answers from Search & Maps.' },
  { id: Tool.TextToSpeech, name: 'Text to Speech', icon: <SpeakerIcon />, description: 'Convert your text into natural-sounding audio.' },
];

const App = () => {
  const [activeTool, setActiveTool] = useState<Tool>(Tool.ChatBot);

  const renderActiveTool = () => {
    switch (activeTool) {
      case Tool.ChatBot:
        return <ChatBot />;
      case Tool.QuickAnswer:
        return <QuickAnswer />;
      case Tool.ImageGenerator:
        return <ImageGenerator />;
      case Tool.ImageStudio:
        return <ImageStudio />;
      case Tool.ComplexSolver:
          return <ComplexSolver />;
      case Tool.GroundingTool:
          return <GroundingTool />;
      case Tool.TextToSpeech:
          return <TextToSpeech />;
      default:
        return <ChatBot />;
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <aside className="w-64 bg-sidebar p-4 overflow-y-auto border-r border-border flex flex-col">
        <h1 className="text-2xl font-bold mb-6 text-text-main flex items-center gap-2">
            <svg className="w-8 h-8 text-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L9.46 6.33L4.69 7.01L8.23 10.63L7.42 15.5L12 13.24L16.58 15.5L15.77 10.63L19.31 7.01L14.54 6.33L12 2Z"/></svg>
            Gemini Studio
        </h1>
        <nav className="flex-grow">
          <ul>
            {tools.map((tool) => (
              <li key={tool.id}>
                <button
                  onClick={() => setActiveTool(tool.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors duration-200 ${
                    activeTool === tool.id
                      ? 'bg-primary text-white'
                      : 'text-text-secondary hover:bg-card hover:text-text-main'
                  }`}
                >
                  {tool.icon}
                  <span className="font-medium">{tool.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="text-xs text-text-secondary mt-4">
            <p>&copy; {new Date().getFullYear()} AI Studio. Powered by Gemini.</p>
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-8 lg:p-10 overflow-y-auto">
        <div className="max-w-4xl mx-auto h-full">
            {renderActiveTool()}
        </div>
      </main>
    </div>
  );
};

export default App;
