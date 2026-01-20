
import React, { useState } from 'react';
import { ScheduleItem } from '../types';
import { suggestSchedule } from '../services/geminiService';

const SchedulePlanner: React.FC = () => {
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [goals, setGoals] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!goals.trim()) return;
    setIsGenerating(true);
    const suggested = await suggestSchedule(goals);
    const newItems: ScheduleItem[] = suggested.map((s, idx) => ({
      id: idx.toString(),
      time: s.time,
      task: s.task,
      completed: false
    }));
    setItems(newItems);
    setIsGenerating(false);
  };

  const toggleComplete = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100 h-full">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
        <svg className="w-6 h-6 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        Study Schedule
      </h2>

      <div className="mb-6 space-y-3">
        <textarea
          placeholder="Enter your exam goals or today's topics..."
          value={goals}
          onChange={(e) => setGoals(e.target.value)}
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all h-24 text-sm"
        />
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full py-2.5 bg-indigo-50 text-indigo-600 rounded-xl font-medium text-sm hover:bg-indigo-100 transition-colors disabled:opacity-50"
        >
          {isGenerating ? 'AI is planning...' : 'Generate with Gemini AI'}
        </button>
      </div>

      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {items.length === 0 ? (
          <div className="text-center py-10 text-slate-400 italic text-sm">
            No schedule items yet. Use the AI to plan your day!
          </div>
        ) : (
          items.map(item => (
            <div key={item.id} className="flex items-center group">
              <div className="w-16 text-xs font-bold text-slate-400 mr-4 tabular-nums">
                {item.time}
              </div>
              <div 
                onClick={() => toggleComplete(item.id)}
                className={`flex-1 p-3 rounded-xl border cursor-pointer transition-all ${item.completed ? 'bg-emerald-50 border-emerald-100 text-emerald-700 line-through opacity-70' : 'bg-slate-50 border-slate-100 text-slate-700 hover:border-indigo-200 hover:bg-white shadow-sm hover:shadow-md'}`}
              >
                {item.task}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SchedulePlanner;
