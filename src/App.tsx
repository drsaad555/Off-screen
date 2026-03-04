import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Power, Clock, Shield, Zap, AlertCircle, ChevronRight, Settings, Moon, Sun, RefreshCcw } from 'lucide-react';

type AppState = 'IDLE' | 'SHUTTING_DOWN' | 'OFF' | 'BOOTING';

export default function App() {
  const [state, setState] = useState<AppState>('IDLE');
  const [shutdownTime, setShutdownTime] = useState('22:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isScheduled, setIsScheduled] = useState(false);
  const [bootProgress, setBootProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isScheduled && state === 'IDLE') {
      const now = currentTime.getHours().toString().padStart(2, '0') + ':' + 
                  currentTime.getMinutes().toString().padStart(2, '0');
      
      if (now === shutdownTime && currentTime.getSeconds() === 0) {
        handleShutdown();
      }
    }

    if (state === 'OFF') {
      const now = currentTime.getHours().toString().padStart(2, '0') + ':' + 
                  currentTime.getMinutes().toString().padStart(2, '0');
      
      if (now === wakeTime && currentTime.getSeconds() === 0) {
        handleBoot();
      }
    }
  }, [currentTime, isScheduled, state, shutdownTime, wakeTime]);

  const addLog = (msg: string) => {
    setLogs(prev => [msg, ...prev].slice(0, 5));
  };

  const handleShutdown = () => {
    setState('SHUTTING_DOWN');
    addLog('Initiating system shutdown sequence...');
    setTimeout(() => {
      setState('OFF');
      addLog('System offline.');
    }, 3000);
  };

  const handleBoot = () => {
    setState('BOOTING');
    setBootProgress(0);
    addLog('Detecting hardware components...');
    
    const interval = setInterval(() => {
      setBootProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setState('IDLE'), 500);
          addLog('System ready.');
          return 100;
        }
        return prev + 2;
      });
    }, 50);
  };

  const toggleSchedule = () => {
    setIsScheduled(!isScheduled);
    addLog(isScheduled ? 'Schedule deactivated.' : 'Schedule active.');
  };

  if (state === 'OFF') {
    return (
      <div 
        className="fixed inset-0 bg-black flex items-center justify-center cursor-none"
        onClick={() => {
          // Secret manual override: click 5 times to wake up
          // But for now let's just show a tiny hint if they click
          addLog('Manual override detected. Waiting for wake time...');
        }}
      >
        <div className="scanline" />
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.05, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="text-[10px] font-mono text-hardware-accent uppercase tracking-[0.5em]"
        >
          ZenPower Offline Mode
        </motion.div>
      </div>
    );
  }

  if (state === 'SHUTTING_DOWN') {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-8">
        <div className="scanline" />
        <motion.div
          animate={{ scale: [1, 0.9, 1.1, 0], opacity: [1, 1, 1, 0] }}
          transition={{ duration: 3, times: [0, 0.8, 0.9, 1] }}
          className="flex flex-col items-center"
        >
          <Power className="w-16 h-16 text-hardware-accent mb-4 animate-pulse" />
          <h2 className="text-xl font-mono text-hardware-accent tracking-widest uppercase mb-2">Shutting Down</h2>
          <div className="w-48 h-1 bg-hardware-border overflow-hidden">
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-full h-full bg-hardware-accent"
            />
          </div>
        </motion.div>
      </div>
    );
  }

  if (state === 'BOOTING') {
    return (
      <div className="fixed inset-0 bg-black p-12 font-mono text-hardware-accent text-sm overflow-hidden">
        <div className="scanline" />
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <pre className="text-[10px] leading-none mb-4">
{`
  ███████╗███████╗███╗   ██╗██████╗  ██████╗ ██╗    ██╗███████╗██████╗ 
  ╚══███╔╝██╔════╝████╗  ██║██╔══██╗██╔═══██╗██║    ██║██╔════╝██╔══██╗
    ███╔╝ █████╗  ██╔██╗ ██║██████╔╝██║   ██║██║ █╗ ██║█████╗  ██████╔╝
   ███╔╝  ██╔══╝  ██║╚██╗██║██╔═══╝ ██║   ██║██║███╗██║██╔══╝  ██╔══██╗
  ███████╗███████╗██║ ╚████║██║     ╚██████╔╝╚███╔███╔╝███████╗██║  ██║
  ╚══════╝╚══════╝╚═╝  ╚═══╝╚═╝      ╚═════╝  ╚══╝╚══╝ ╚══════╝╚═╝  ╚═╝
`}
            </pre>
            <p className="mb-1">ZENPOWER OS v4.2.0-LTS</p>
            <p className="mb-1">CPU: QUANTUM-X8 CORE @ 5.2GHZ</p>
            <p className="mb-4">MEMORY: 128GB NEURAL-RAM OK</p>
          </div>

          <div className="space-y-1 mb-8">
            <p>[ OK ] Initializing kernel modules...</p>
            <p>[ OK ] Mounting virtual file systems...</p>
            <p>[ OK ] Starting hardware abstraction layer...</p>
            <p>[ OK ] Establishing secure handshake...</p>
            {bootProgress > 40 && <p>[ OK ] Loading user profile: ZEN_USER_01</p>}
            {bootProgress > 70 && <p>[ OK ] Synchronizing temporal coordinates...</p>}
            {bootProgress > 90 && <p>[ OK ] System integrity check passed.</p>}
          </div>

          <div className="w-full h-4 border border-hardware-accent p-0.5">
            <motion.div 
              className="h-full bg-hardware-accent"
              style={{ width: `${bootProgress}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[10px]">
            <span>BOOT_SEQUENCE_ACTIVE</span>
            <span>{bootProgress}%</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 relative">
      <div className="scanline" />
      
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(circle, #2a2d32 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <main className="w-full max-w-md z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight text-white flex items-center gap-2">
              <Zap className="text-hardware-accent w-6 h-6" />
              ZENPOWER
            </h1>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Digital Detox Protocol</p>
          </div>
          <div className="flex gap-2">
            <button className="p-2 rounded-full border border-hardware-border hover:bg-hardware-card transition-colors">
              <Settings className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Main Widget */}
        <div className="bg-hardware-card border border-hardware-border rounded-2xl p-6 shadow-2xl relative overflow-hidden mb-6">
          <div className="absolute top-0 right-0 p-4">
            <div className={`w-2 h-2 rounded-full ${isScheduled ? 'bg-hardware-accent shadow-[0_0_8px_rgba(0,255,65,0.6)]' : 'bg-red-500'} animate-pulse`} />
          </div>

          <div className="flex flex-col items-center mb-8">
            <div className="text-5xl font-mono font-light tracking-tighter mb-2">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
            </div>
            <div className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">System Time (UTC)</div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-hardware-bg/50 border border-hardware-border rounded-xl p-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Moon className="w-3 h-3" />
                <span className="text-[10px] font-mono uppercase tracking-wider">Shutdown</span>
              </div>
              <input 
                type="time" 
                value={shutdownTime}
                onChange={(e) => setShutdownTime(e.target.value)}
                className="bg-transparent text-xl font-mono w-full focus:outline-none text-white"
              />
            </div>
            <div className="bg-hardware-bg/50 border border-hardware-border rounded-xl p-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Sun className="w-3 h-3" />
                <span className="text-[10px] font-mono uppercase tracking-wider">Wake Up</span>
              </div>
              <input 
                type="time" 
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="bg-transparent text-xl font-mono w-full focus:outline-none text-white"
              />
            </div>
          </div>

          <button 
            onClick={toggleSchedule}
            className={`w-full py-4 rounded-xl font-display font-bold text-sm tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 ${
              isScheduled 
              ? 'bg-hardware-accent text-black hover:bg-opacity-90' 
              : 'bg-hardware-bg border border-hardware-accent text-hardware-accent hover:bg-hardware-accent hover:text-black'
            }`}
          >
            {isScheduled ? <Shield className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
            {isScheduled ? 'Protocol Active' : 'Activate Protocol'}
          </button>
        </div>

        {/* Status & Logs */}
        <div className="grid grid-cols-1 gap-4">
          <div className="bg-hardware-card border border-hardware-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-gray-500" />
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">System Logs</span>
              </div>
              <RefreshCcw className="w-3 h-3 text-gray-600 cursor-pointer hover:text-gray-400" onClick={() => setLogs([])} />
            </div>
            <div className="space-y-2 font-mono text-[10px]">
              {logs.length === 0 && <p className="text-gray-700 italic">No recent activity...</p>}
              {logs.map((log, i) => (
                <div key={i} className="flex items-start gap-2 text-gray-400">
                  <span className="text-hardware-accent opacity-50">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
                  <span>{log}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-hardware-card border border-hardware-border rounded-xl p-4 flex items-center justify-between group cursor-pointer hover:border-hardware-accent transition-colors"
               onClick={handleShutdown}>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
                <Power className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold">Manual Shutdown</div>
                <div className="text-[9px] text-gray-500 uppercase tracking-tighter">Immediate power cycle</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-hardware-accent transition-colors" />
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center">
          <p className="text-[9px] font-mono text-gray-600 uppercase tracking-[0.3em]">
            Hardware Limitation: Simulated Environment
          </p>
          <p className="text-[8px] font-mono text-gray-700 mt-2 max-w-[250px] mx-auto">
            Web applications cannot access OS-level power controls. This app provides a psychological barrier to device usage.
          </p>
        </div>
      </main>
    </div>
  );
}
