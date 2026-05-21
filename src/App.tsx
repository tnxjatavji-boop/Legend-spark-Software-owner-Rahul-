/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Timer, Trophy, ShieldAlert, ExternalLink, Activity } from "lucide-react";

interface Prediction {
  period: string;
  size: "BIG" | "SMALL";
  n1: number;
  n2: number;
  time: string;
}

export default function App() {
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [history, setHistory] = useState<any[]>([]);

  // Update timer
  useEffect(() => {
    const timer = setInterval(() => {
      const s = new Date().getSeconds();
      setTimeLeft(60 - s);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Poll our internal server API
  useEffect(() => {
    const fetchPred = async () => {
      try {
        const res = await fetch("/api/prediction");
        const contentType = res.headers.get("content-type");
        if (!res.ok || !contentType || !contentType.includes("application/json")) {
          const text = await res.text();
          console.warn("Non-JSON response received:", text.slice(0, 50));
          return;
        }
        const data = await res.json();
        if (data && data.period && data.period !== prediction?.period) {
          setPrediction(data);
          // If we have a new prediction, it means the previous one finished
          // In a real app we'd fetch the actual result, but for demo we show the last one in history
          if (prediction) {
             setHistory(prev => [{ ...prediction, id: Date.now() }, ...prev].slice(0, 5));
          }
        }
      } catch (e) {
        console.error("API Error:", e);
      }
    };
    const interval = setInterval(fetchPred, 2000);
    fetchPred();
    return () => clearInterval(interval);
  }, [prediction]);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-pink-500 selection:text-white p-4 flex flex-col items-center justify-center overflow-hidden">
      {/* Branding */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-6"
      >
        <span className="text-[#ff0055] font-black text-lg tracking-widest drop-shadow-[0_0_8px_#ff0055]">
          ⚡ SPARK WINGO 1 MINUTE ⚡
        </span>
        <h1 className="text-4xl font-black text-[#00d2ff] drop-shadow-[0_0_20px_#00d2ff] mt-2 italic">
          PREDICTOR AI
        </h1>
      </motion.div>

      <div className="w-full max-w-md space-y-4">
        {/* Period & Timer */}
        <div className="bg-[#080808] border border-white/5 rounded-2xl p-5 flex justify-between items-center shadow-xl">
          <div className="flex flex-col">
            <span className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Period ID</span>
            <span className="text-3xl font-black text-white">
              {prediction ? prediction.period.slice(-4) : "----"}
            </span>
          </div>
          <div className="flex items-center gap-3 border-l border-white/10 pl-6">
            <Timer className="w-8 h-8 text-[#00FF00] animate-pulse" />
            <span className="text-3xl font-black text-[#00FF00] tabular-nums drop-shadow-[0_0_10px_#00FF00]">
              00:{timeLeft.toString().padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* Prediction Card */}
        <motion.div 
          layout
          className="relative bg-gradient-to-b from-[#f3d078] to-[#d4a742] rounded-[40px] border-[5px] border-white p-8 flex flex-col items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden"
        >
          {/* Subtle noise pattern overlay */}
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fiber.png')] pointer-events-none" />
          
          <AnimatePresence mode="wait">
            <motion.div
              key={prediction?.size || 'loading'}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.2, opacity: 0 }}
              className="flex flex-col items-center"
            >
              <span className="text-black/30 font-black text-sm uppercase tracking-[0.2em] mb-2">Predicted Result</span>
              <h2 className="text-8xl font-black text-[#1a1100] tracking-tighter mb-6 leading-none">
                {prediction ? prediction.size : "SCAN"}
              </h2>

              <div className="flex gap-6">
                {[prediction?.n1, prediction?.n2].map((num, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.1 }}
                    className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl font-black shadow-2xl border-4 ${
                      i === 0 
                        ? "bg-black text-[#f3d078] border-[#f3d078]" 
                        : "bg-white text-black border-white"
                    }`}
                  >
                    {num !== undefined ? num : "?"}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* History Table */}
        <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-4 h-48 overflow-y-auto scrollbar-hide">
          <table className="w-full text-center">
            <thead>
              <tr className="text-white/40 text-[10px] font-black uppercase border-b border-white/5">
                <th className="pb-2">Period</th>
                <th className="pb-2">Prediction</th>
                <th className="pb-2">Numbers</th>
                <th className="pb-2 flex items-center justify-center gap-1">Status <Activity size={10}/></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-black text-sm">
              {history.length > 0 ? history.map((item) => (
                <tr key={item.id} className="text-white/80">
                  <td className="py-3">{item.period.slice(-4)}</td>
                  <td className={`py-3 ${item.size === 'BIG' ? 'text-red-500' : 'text-green-500'}`}>
                    {item.size}
                  </td>
                  <td className="py-3">{item.n1}, {item.n2}</td>
                  <td className="py-3">
                    <span className="bg-black text-[#f3d078] border border-[#f3d078]/50 px-2 py-1 rounded text-[10px]">
                      COMPLETED
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-8 text-white/20 italic">No history yet... Waiting for signals</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 flex flex-col items-center justify-center space-y-2">
           <Activity className="w-8 h-8 text-[#00ffcc] animate-pulse" />
           <p className="text-white font-bold text-center">SYSTEM OPERATIONAL</p>
           <p className="text-white/40 text-xs text-center uppercase tracking-widest font-black">Signals sending to linked Telegram bot</p>
        </div>
        
        <div className="flex justify-center gap-2 text-white/20 text-[10px] font-bold uppercase tracking-widest">
           <Activity className="w-3 h-3" />
           Bot Active & Sending Signals to Telegram 🚀
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0% { transform: translateX(0); }
          25% { transform: translateX(-4px) rotate(-1deg); }
          50% { transform: translateX(4px) rotate(1deg); }
          75% { transform: translateX(-4px) rotate(-1deg); }
          100% { transform: translateX(0); }
        }
        .animate-shake {
          animation: shake 0.4s infinite;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
