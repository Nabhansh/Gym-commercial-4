import React, { useEffect, useRef, useState } from 'react';
import { GeneratedContent } from '../types';
import { Play, Pause, RotateCcw, Volume2 } from 'lucide-react';

interface StoryDisplayProps {
  data: GeneratedContent;
  onReset: () => void;
}

const StoryDisplay: React.FC<StoryDisplayProps> = ({ data, onReset }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const startTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);

  // Initialize Audio Context on mount
  useEffect(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return () => {
      stopAudio();
      if (audioContextRef.current?.state !== 'closed') {
        audioContextRef.current?.close();
      }
    };
  }, []);

  const playAudio = () => {
    if (!data.audioBuffer || !audioContextRef.current) return;

    // If context is suspended (browser policy), resume it
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }

    const ctx = audioContextRef.current;
    const source = ctx.createBufferSource();
    source.buffer = data.audioBuffer;
    source.connect(ctx.destination);
    
    // Calculate start time based on where we paused
    const offset = pauseTimeRef.current % data.audioBuffer.duration;
    source.start(0, offset);
    
    sourceNodeRef.current = source;
    startTimeRef.current = ctx.currentTime - offset;
    setIsPlaying(true);

    source.onended = () => {
        // Only reset if it finished naturally, not if we stopped it manually to pause
        // We handle manual stop state in stopAudio/pauseAudio
    };
    
    // Start tracking progress
    const updateProgress = () => {
      if (!ctx) return;
      const elapsed = ctx.currentTime - startTimeRef.current;
      const duration = data.audioBuffer!.duration;
      const p = Math.min((elapsed / duration) * 100, 100);
      setProgress(p);

      if (elapsed >= duration) {
        setIsPlaying(false);
        pauseTimeRef.current = 0;
        setProgress(100);
      } else {
        animationFrameRef.current = requestAnimationFrame(updateProgress);
      }
    };
    animationFrameRef.current = requestAnimationFrame(updateProgress);
  };

  const pauseAudio = () => {
    if (sourceNodeRef.current && audioContextRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
      pauseTimeRef.current = audioContextRef.current.currentTime - startTimeRef.current;
      setIsPlaying(false);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
  };

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setIsPlaying(false);
    pauseTimeRef.current = 0;
    setProgress(0);
  };

  const togglePlay = () => {
    if (isPlaying) {
      pauseAudio();
    } else {
      if (progress >= 100) {
        pauseTimeRef.current = 0;
        setProgress(0);
      }
      playAudio();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-fade-in pb-20">
      {/* Header Actions */}
      <div className="flex justify-between items-center">
        <button 
          onClick={onReset}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Create New Story</span>
        </button>
      </div>

      <div className="bg-slate-900 rounded-lg overflow-hidden shadow-2xl border border-slate-800">
        {/* Cover Image */}
        {data.imageUrl && (
          <div className="relative w-full aspect-video md:aspect-[21/9] overflow-hidden group">
            <img 
              src={data.imageUrl} 
              alt="Story Cover" 
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-90"></div>
            
            <div className="absolute bottom-0 left-0 p-8 w-full">
               <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 drop-shadow-lg leading-tight">
                {data.story.title}
              </h1>
            </div>
          </div>
        )}

        {/* Story Content */}
        <div className="p-8 md:p-12">
          {/* Audio Player Controls */}
          <div className="bg-slate-800/50 rounded-xl p-4 mb-8 flex items-center gap-4 border border-slate-700/50 backdrop-blur">
             <button
                onClick={togglePlay}
                className="w-12 h-12 flex items-center justify-center rounded-full bg-indigo-500 hover:bg-indigo-400 text-white transition-colors shadow-lg"
             >
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
             </button>
             
             <div className="flex-1">
                <div className="flex justify-between text-xs text-slate-400 mb-2 font-medium uppercase tracking-wide">
                    <span>Narration</span>
                    <span>{isPlaying ? 'Playing' : 'Paused'}</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-indigo-500 transition-all duration-100 ease-linear"
                        style={{ width: `${progress}%` }}
                    />
                </div>
             </div>

             <Volume2 className="w-5 h-5 text-slate-400" />
          </div>

          <div className="prose prose-invert prose-lg max-w-none font-serif text-slate-300 leading-relaxed">
             {data.story.content.split('\n').map((paragraph, idx) => (
               paragraph.trim() && <p key={idx} className="mb-6 first-letter:text-5xl first-letter:font-display first-letter:text-indigo-400 first-letter:mr-1 first-letter:float-left">{paragraph}</p>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryDisplay;