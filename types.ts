export enum Tool {
  ChatBot = 'ChatBot',
  QuickAnswer = 'QuickAnswer',
  ImageGenerator = 'ImageGenerator',
  ImageStudio = 'ImageStudio',
  ComplexSolver = 'ComplexSolver',
  GroundingTool = 'GroundingTool',
  TextToSpeech = 'TextToSpeech',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: {
        reviewSnippets: {
            uri: string;
            reviewText: string;
            reviewerName: string;
        }[];
    }[];
  };
}
