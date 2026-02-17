import React, { useState } from 'react';
import { VOICES, DEFAULT_VOICE } from '../constants';
import { BookOpen, Sparkles, Mic } from 'lucide-react';

interface InputAreaProps {
  onGenerate: (topic: string, mood: string, voice: string) => void;
  isGenerating: boolean;
}

const MOODS = ['Adventurous', 'Mysterious', 'Whimsical', 'Dark', 'Hopeful', 'Sci-Fi'];

const InputArea: React.FC<InputAreaProps> = ({ onGenerate, isGenerating }) => {
  const [topic, setTopic] = useState('');
  const [mood, setMood] = useState(MOODS[0]);
  const [voice, setVoice] = useState(DEFAULT_VOICE);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onGenerate(topic, mood, voice);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700 shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="w-6 h-6 text-indigo-400" />
        <h2 className="text-xl font-display font-semibold text-slate-100">Start Your Journey</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Topic Input */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2">
            What is your story about?
          </label>
          <div className="relative">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., A robot who loves gardening..."
              className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              disabled={isGenerating}
            />
            <Sparkles className="absolute right-3 top-3.5 w-5 h-5 text-indigo-500 opacity-50" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mood Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Atmosphere & Mood
            </label>
            <div className="grid grid-cols-2 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  disabled={isGenerating}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 border ${
                    mood === m
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-slate-900/30 border-slate-700 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Narrator Voice
            </label>
            <div className="space-y-2">
              {VOICES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVoice(v.id)}
                  disabled={isGenerating}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 border text-left ${
                    voice === v.id
                      ? 'bg-emerald-900/40 border-emerald-500/50 text-emerald-100'
                      : 'bg-slate-900/30 border-slate-700 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <Mic className="w-4 h-4 opacity-70" />
                  {v.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!topic.trim() || isGenerating}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-4 rounded-lg shadow-lg transform transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Crafting Story...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Weave Story</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default InputArea;