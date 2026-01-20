
import React, { useState, useEffect, useRef } from 'react';
import { StudyMode, StudySession } from '../types';

interface TimerProps {
  onSessionComplete: (session: StudySession) => void;
  onHourlyNotification: () => void;
}

const Timer: React.FC<TimerProps> = ({ onSessionComplete, onHourlyNotification }) => {
  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [mode, setMode] = useState<StudyMode>('OFFLINE');
  const [subject, setSubject] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  
  // Fix: Use any to avoid NodeJS.Timeout namespace error in browser environment
  const intervalRef = useRef<any>(null);
  const lastHourRef = useRef<number>(0);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          const newSeconds = s + 1;
          // Check for hourly notification
          if (newSeconds > 0 && newSeconds % 3600 === 0) {
            onHourlyNotification();
          }
          return newSeconds;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, onHourlyNotification]);

  const toggleTimer = () => {
    if (!isActive) {
      if (!subject.trim()) {
        alert("Please enter a subject name first!");
        return;
      }
      setStartTime(Date.now());
      setIsActive(true);
    } else {
      setIsActive(false);
      if (startTime) {
        onSessionComplete({
          id: Math.random().toString(36).substr(2, 9),
          startTime,
          endTime: Date.now(),
          duration: seconds,
          mode,
          subject
        });
      }
      setSeconds(0);
      setSubject('');
    }
  };

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100 transition-all hover:shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Focus Timer</h2>
        <div className="flex bg-slate-100 rounded-full p-1">
          <button
            onClick={() => setMode('OFFLINE')}
            disabled={isActive}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${mode === 'OFFLINE' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Offline
          </button>
          <button
            onClick={() => setMode('TELEGRAM')}
            disabled={isActive}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${mode === 'TELEGRAM' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Telegram
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center py-10">
        <div className="text-7xl font-mono font-bold text-indigo-600 mb-8 tracking-tighter">
          {formatTime(seconds)}
        </div>
        
        <input
          type="text"
          placeholder="What are you studying?"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          disabled={isActive}
          className="w-full max-w-xs mb-8 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-center text-lg"
        />

        <button
          onClick={toggleTimer}
          className={`w-full max-w-xs py-4 rounded-2xl font-semibold text-lg transition-all transform active:scale-95 ${isActive 
            ? 'bg-rose-500 text-white shadow-rose-200 shadow-lg hover:bg-rose-600' 
            : 'bg-indigo-600 text-white shadow-indigo-200 shadow-lg hover:bg-indigo-700'}`}
        >
          {isActive ? 'Stop Session' : 'Start Focus'}
        </button>
      </div>

      <div className="mt-6 flex items-center justify-center text-slate-400 text-sm">
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Tracking in {mode} mode
      </div>
    </div>
  );
};

export default Timer;
