
import React, { useState } from 'react';
import { solveDoubt } from '../services/geminiService';
import { DoubtEntry } from '../types';

const DoubtEngine: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [subject, setSubject] = useState('General');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<DoubtEntry[]>([]);

  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoading(true);
    try {
      const answer = await solveDoubt(question, subject);
      if (answer) {
        setHistory(prev => [{
          question,
          answer,
          subject,
          timestamp: Date.now()
        }, ...prev]);
        setQuestion('');
      }
    } catch (err) {
      alert("Error connecting to the doubt engine. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100 flex flex-col h-full">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
        <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center text-violet-600 mr-3">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
        </div>
        Doubt Engine Pro
      </h2>

      <div className="space-y-4 mb-6">
        <select 
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option>General</option>
          <option>Mathematics</option>
          <option>Physics</option>
          <option>Chemistry</option>
          <option>Biology</option>
          <option>History</option>
        </select>
        <textarea
          placeholder="Ask your academic doubt here... (e.g., 'Explain the second law of thermodynamics')"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all h-32 text-sm"
        />
        <button
          onClick={handleAsk}
          disabled={loading}
          className="w-full py-3 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-700 transition-all disabled:opacity-50 flex items-center justify-center"
        >
          {loading ? (
            <><svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Analyzing Doubt...</>
          ) : 'Solve Now'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {history.map((entry, idx) => (
          <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-xs font-bold text-violet-500 mb-1">{entry.subject}</p>
            <p className="font-bold text-slate-800 text-sm mb-2 italic">Q: {entry.question}</p>
            <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
              {entry.answer}
            </div>
          </div>
        ))}
        {history.length === 0 && !loading && (
          <div className="text-center py-20 text-slate-400 text-sm italic">
            Your solved doubts will appear here.
          </div>
        )}
      </div>
    </div>
  );
};

export default DoubtEngine;
