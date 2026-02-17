import React from 'react';
import { AppState } from '../types';

interface LoadingScreenProps {
  state: AppState;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ state }) => {
  const getMessage = () => {
    switch (state) {
      case AppState.GENERATING_TEXT:
        return "Weaving the narrative thread...";
      case AppState.GENERATING_MEDIA:
        return "Painting the scene & composing the voice...";
      default:
        return "Loading...";
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="relative w-24 h-24 mb-8">
        <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
        <div className="absolute inset-4 bg-indigo-900/30 rounded-full animate-pulse-slow"></div>
      </div>
      <h3 className="text-2xl font-display text-white mb-2">{getMessage()}</h3>
      <p className="text-slate-400 text-sm">Powered by Gemini 2.5 & 3</p>
    </div>
  );
};

export default LoadingScreen;