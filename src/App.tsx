import { useState, useRef, useEffect } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { motion } from 'motion/react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Terminal, Activity, Cpu, Database } from 'lucide-react';
import { Slider } from '@/components/ui/slider';

interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover: string;
  color: string;
}

const DUMMY_TRACKS: Track[] = [
  {
    id: 1,
    title: "PROTOCOL_01",
    artist: "SYNTH_CORE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/glitch1/300/300",
    color: "#ff00ff"
  },
  {
    id: 2,
    title: "NEURAL_DUMP",
    artist: "VOID_BEATS",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/glitch2/300/300",
    color: "#00ffff"
  },
  {
    id: 3,
    title: "LOGIC_ERROR",
    artist: "NULL_PTR",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/glitch3/300/300",
    color: "#ffffff"
  }
];

export default function App() {
  const [highScore, setHighScore] = useState(0);
  const [currentScore, setCurrentScore] = useState(0);
  
  // Music State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState([70]);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume[0] / 100;
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Playback failed", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setProgress(value[0]);
    }
  };

  const handleSkip = (direction: 'next' | 'prev') => {
    if (direction === 'next') {
      setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    } else {
      setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    }
    setIsPlaying(true);
  };

  const handleScoreChange = (score: number) => {
    setCurrentScore(score);
    if (score > highScore) {
      setHighScore(score);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-screen flex flex-col bg-bg text-white font-mono overflow-hidden selection:bg-glitch-magenta/50">
      <div className="static-noise" />
      
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => handleSkip('next')}
      />

      {/* Header */}
      <header className="h-16 px-8 flex justify-between items-center border-b-2 border-glitch-cyan/30 bg-black relative z-10">
        <div className="flex items-center gap-4">
          <Terminal className="w-6 h-6 text-glitch-cyan animate-pulse" />
          <h1 className="text-3xl font-bold tracking-widest glitch-text" data-text="SYSTEM_VOID">
            SYSTEM_VOID
          </h1>
        </div>
        <div className="flex gap-8 text-xl uppercase tracking-tighter">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-glitch-magenta/70">DATA_COLLECTED</span>
            <span className="text-glitch-magenta">{currentScore.toString().padStart(6, '0')}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-glitch-cyan/70">MAX_REACH</span>
            <span className="text-glitch-cyan">{highScore.toString().padStart(6, '0')}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 grid grid-cols-[300px_1fr] gap-0 overflow-hidden relative z-10">
        {/* Sidebar - Playlist */}
        <aside className="border-r-2 border-glitch-cyan/20 flex flex-col bg-black/50 backdrop-blur-sm">
          <div className="p-4 border-b-2 border-glitch-cyan/20 flex items-center gap-2">
            <Database className="w-4 h-4 text-glitch-cyan" />
            <span className="text-xs font-bold uppercase tracking-widest text-glitch-cyan">AUDIO_BUFFERS</span>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {DUMMY_TRACKS.map((track, index) => (
              <div
                key={track.id}
                onClick={() => {
                  setCurrentTrackIndex(index);
                  setIsPlaying(true);
                }}
                className={`p-4 flex items-center gap-4 border-b border-white/5 cursor-pointer transition-all group ${
                  currentTrackIndex === index ? 'bg-glitch-magenta/20 border-l-4 border-l-glitch-magenta' : 'hover:bg-white/5'
                }`}
              >
                <div className="text-xs font-mono text-white/30 group-hover:text-glitch-cyan">
                  {(index + 1).toString().padStart(2, '0')}
                </div>
                <div className="flex flex-col overflow-hidden">
                  <span className={`text-sm font-bold truncate ${currentTrackIndex === index ? 'text-glitch-magenta' : 'text-white'}`}>
                    {track.title}
                  </span>
                  <span className="text-[10px] text-white/40 uppercase tracking-widest">{track.artist}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t-2 border-glitch-cyan/20 mt-auto bg-glitch-cyan/5">
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="w-3 h-3 text-glitch-cyan" />
              <span className="text-[10px] text-glitch-cyan uppercase">PROCESS_SPEED</span>
            </div>
            <div className="text-2xl font-bold text-glitch-cyan">1.50_GHZ</div>
          </div>
        </aside>

        {/* Game Area */}
        <section className="flex justify-center items-center relative bg-black overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
          <div className="screen-tear">
            <SnakeGame onScoreChange={handleScoreChange} />
          </div>
          <div className="absolute bottom-4 left-4 flex gap-4">
            <div className="flex items-center gap-2 text-[10px] text-glitch-cyan/50 uppercase tracking-widest">
              <Activity className="w-3 h-3" />
              <span>LINK_ACTIVE</span>
            </div>
          </div>
          <div className="absolute top-4 right-4 text-[10px] text-white/20 uppercase tracking-widest font-mono">
            INPUT_REQUIRED: [WASD] // [SPACE]
          </div>
        </section>
      </main>

      {/* Footer - Controls */}
      <footer className="h-24 bg-black border-t-2 border-glitch-magenta/30 px-8 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-6 w-[300px]">
          <div className="relative w-12 h-12 bg-glitch-magenta/20 border border-glitch-magenta/50 overflow-hidden">
            <img src={currentTrack.cover} alt="" className="w-full h-full object-cover opacity-50 grayscale contrast-150" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-glitch-magenta/10 animate-pulse" />
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-lg font-bold truncate text-glitch-magenta tracking-tighter">{currentTrack.title}</span>
            <span className="text-[10px] text-glitch-cyan uppercase tracking-widest">STREAMING_NOW</span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 flex-1 max-w-xl">
          <div className="flex items-center gap-12">
            <button onClick={() => handleSkip('prev')} className="text-white/50 hover:text-glitch-cyan transition-colors">
              <SkipBack className="w-6 h-6" />
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-14 h-14 border-2 border-white text-white flex items-center justify-center hover:bg-white hover:text-black transition-all active:scale-95"
            >
              {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
            </button>
            <button onClick={() => handleSkip('next')} className="text-white/50 hover:text-glitch-magenta transition-colors">
              <SkipForward className="w-6 h-6" />
            </button>
          </div>
          <div className="w-full flex items-center gap-4">
            <span className="text-xs font-mono text-white/30 w-12 text-right">{formatTime(progress)}</span>
            <div className="flex-1">
              <Slider
                value={[progress]}
                max={duration || 100}
                step={1}
                onValueChange={handleSeek}
                className="cursor-pointer"
              />
            </div>
            <span className="text-xs font-mono text-white/30 w-12">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="w-[300px] flex justify-end items-center gap-4">
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] text-white/30 uppercase tracking-widest">GAIN_LEVEL</span>
            <div className="w-32">
              <Slider
                value={volume}
                max={100}
                step={1}
                onValueChange={setVolume}
              />
            </div>
          </div>
          <div className="text-xl font-bold text-glitch-cyan w-12 text-right">{volume[0]}%</div>
        </div>
      </footer>
    </div>
  );
}
