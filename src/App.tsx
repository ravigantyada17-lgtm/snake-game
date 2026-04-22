import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="h-screen w-full bg-black text-[#00ffff] font-term crt flex flex-col overflow-hidden relative uppercase selection:bg-[#ff00ff] selection:text-black">
       
       {/* Static noise & Scanlines */}
       <div className="absolute inset-0 pointer-events-none opacity-[0.15] bg-noise mix-blend-screen z-50"></div>
       <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-40 opacity-70"></div>

       {/* Header */}
       <header className="h-auto md:h-24 border-b-4 border-[#ff00ff] flex flex-col md:flex-row md:items-end justify-between p-4 bg-black z-20 shrink-0 gap-4 screen-tear">
          <div className="flex flex-col">
             <h1 className="text-3xl md:text-5xl font-pixel text-[#00ffff] chromatic glitch" data-text="SERPENT_OS.EXE">
                SERPENT_OS.EXE
             </h1>
             <span className="text-[#ff00ff] text-xl tracking-widest mt-2 block">{'>'}v.1.0_BETA // UNAUTHORIZED_ACCESS_DETECTED</span>
          </div>
          <div className="flex flex-col items-end text-xl tracking-widest text-[#00ffff] border-4 border-[#00ffff] bg-black p-2 min-w-[200px]">
             <div className="flex justify-between w-full">
                <span>MEM_ADDR_</span>
                <span>0x{score.toString(16).toUpperCase().padStart(4, '0')}</span>
             </div>
             <div className="flex justify-between w-full mt-1">
                <span>SYS_STAT_</span>
                <span className="text-[#ff00ff] animate-pulse">ACTIVE</span>
             </div>
          </div>
       </header>

       {/* Main Content */}
       <main className="flex-1 flex flex-col md:flex-row overflow-hidden p-4 gap-6 z-10">
          
          <aside className="w-full md:w-96 border-4 border-[#00ffff] bg-black flex flex-col p-4 shrink-0 overflow-y-auto">
             <h2 className="text-2xl md:text-3xl tracking-widest text-[#ff00ff] mb-6 border-b-4 border-[#ff00ff] pb-2 font-bold chromatic">
               {'>'} DATA_STREAM_AUDIO
             </h2>
             <MusicPlayer />
          </aside>

          <section className="flex-1 border-4 border-[#ff00ff] bg-black relative flex flex-col items-center justify-center p-4 overflow-hidden">
             <SnakeGame onScoreChange={setScore} />
             
             <div className="absolute bottom-4 right-4 flex flex-col gap-1 font-pixel text-[10px] text-[#00ffff] text-right">
                <span>{'>'} INIT_SEQ: [W_A_S_D]</span>
                <span className="text-[#ff00ff] chromatic">{'>'} AWAITING_EXEC</span>
             </div>
          </section>
       </main>
    </div>
  );
}
