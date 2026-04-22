import { useState, useRef, useEffect } from 'react';

const TRACKS = [
  {
    title: 'NEON_DREAMS.WAV',
    artist: 'NEURAL_NET_4',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    title: 'CYBER_PULSE.DAT',
    artist: 'DEEP_L3ARNING',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    title: 'DIGITAL_HRZN.BIN',
    artist: 'GPT_MUSIC_V2',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration > 0) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    nextTrack();
  };

  return (
    <div className="w-full flex flex-col gap-6 font-term text-2xl uppercase h-full max-h-full">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />

      <div className="flex flex-col gap-3">
        {TRACKS.map((track, idx) => {
          const active = idx === currentTrackIndex;
          return (
            <div 
              key={idx} 
              onClick={() => { setCurrentTrackIndex(idx); setIsPlaying(true); }}
              className={`border-4 p-2 cursor-pointer flex justify-between items-center bg-black transition-none ${
                active ? 'border-[#ff00ff] bg-[#ff00ff] text-black chromatic font-bold screen-tear' : 'border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black'
              }`}
            >
              <span className="truncate pr-4">{'>'} {track.title}</span>
              <span className="font-pixel text-[12px] shrink-0">[{idx}]</span>
            </div>
          );
        })}
      </div>

      <div className="border-4 border-[#00ffff] p-4 mt-auto flex flex-col gap-6 bg-black z-10">
        <div className="flex flex-col">
          <p className="text-[#ff00ff] mb-2 text-xl font-bold">{'>'} CURRENT_HIVE_TRACK:</p>
          <div className="w-full overflow-hidden">
             <p className="font-pixel text-[14px] leading-tight glitch chromatic text-[#00ffff]" data-text={currentTrack.title}>
               {currentTrack.title}
             </p>
          </div>
        </div>
        
        <div className="relative h-6 border-4 border-[#ff00ff] bg-black cursor-pointer group" onClick={(e) => {
             if (audioRef.current) {
               const rect = e.currentTarget.getBoundingClientRect();
               const pos = (e.clientX - rect.left) / rect.width;
               audioRef.current.currentTime = pos * audioRef.current.duration;
             }
          }}>
          <div className="absolute left-0 top-0 h-full bg-[#00ffff] group-hover:bg-[#ff00ff]" style={{ width: `${progress}%` }}></div>
        </div>

        <div className="flex flex-col gap-4 border-t-4 border-[#00ffff] pt-4">
          <div className="flex justify-between w-full">
            <button onClick={prevTrack} className="px-3 py-1 bg-black text-[#00ffff] border-4 border-[#00ffff] hover:bg-[#00ffff] hover:text-black">
              {'[<<]'}
            </button>
            <button onClick={togglePlay} className="px-6 py-1 bg-[#ff00ff] text-black font-bold uppercase hover:bg-black hover:text-[#ff00ff] border-4 border-[#ff00ff] font-pixel text-[12px]">
              {isPlaying ? 'PAUSE' : 'PLAY'}
            </button>
            <button onClick={nextTrack} className="px-3 py-1 bg-black text-[#00ffff] border-4 border-[#00ffff] hover:bg-[#00ffff] hover:text-black">
              {'[>>]'}
            </button>
          </div>
          
          <div className="flex items-center gap-4 bg-black border-4 border-[#ff00ff] p-2">
             <button onClick={() => setIsMuted(!isMuted)} className="text-[#ff00ff] font-bold w-16 shrink-0 text-left cursor-pointer">
               {isMuted || volume === 0 ? 'MUTE' : 'VOL>'}
             </button>
             <input 
               type="range" 
               min="0" max="1" step="0.01" 
               value={isMuted ? 0 : volume}
               onChange={(e) => { setVolume(parseFloat(e.target.value)); setIsMuted(false); }}
               className="w-full flex-1 cursor-pointer"
             />
          </div>
        </div>
      </div>
    </div>
  );
}
