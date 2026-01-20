
import React, { useState } from 'react';
import { StudySession, ParentConfig } from '../types';
import { generateStudyReport } from '../services/geminiService';

interface ParentNotificationCenterProps {
  sessions: StudySession[];
}

const ParentNotificationCenter: React.FC<ParentNotificationCenterProps> = ({ sessions }) => {
  const [config, setConfig] = useState<ParentConfig>({
    email: '',
    name: 'Parent',
    notificationFrequency: 'hourly'
  });
  const [report, setReport] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReport = async () => {
    if (sessions.length === 0) {
      alert("Track some study sessions first!");
      return;
    }
    setIsGenerating(true);
    const generated = await generateStudyReport(sessions, config.name);
    setReport(generated);
    setIsGenerating(false);
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
        <svg className="w-6 h-6 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        Parent Dashboard
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Parent Name</label>
          <input
            type="text"
            value={config.name}
            onChange={(e) => setConfig({ ...config, name: e.target.value })}
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Frequency</label>
          <select
            value={config.notificationFrequency}
            onChange={(e) => setConfig({ ...config, notificationFrequency: e.target.value as any })}
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="hourly">Hourly During Focus</option>
            <option value="daily">Daily Summary</option>
          </select>
        </div>
      </div>

      <div className="flex-1 bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-6 overflow-y-auto min-h-[150px]">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Live Log Preview</p>
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <p className="text-slate-400 text-sm italic text-center mt-4">Logging sessions as they finish...</p>
          ) : (
            sessions.map((s, idx) => (
              <div key={idx} className="flex items-center text-sm text-slate-600 bg-white p-2 rounded-lg shadow-sm border border-slate-100">
                <span className={`w-2 h-2 rounded-full mr-3 ${s.mode === 'TELEGRAM' ? 'bg-sky-400' : 'bg-indigo-400'}`}></span>
                <span className="font-medium mr-2">{s.subject}</span>
                <span className="text-slate-400 ml-auto">{Math.floor(s.duration / 60)} mins</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-auto">
        <button
          onClick={handleGenerateReport}
          disabled={isGenerating}
          className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50"
        >
          {isGenerating ? 'AI Drafting...' : 'Generate Parent Update Report'}
        </button>
      </div>

      {report && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800">AI Report for {config.name}</h3>
              <button onClick={() => setReport(null)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl text-slate-700 text-sm leading-relaxed border border-slate-100 whitespace-pre-wrap italic">
              "{report}"
            </div>
            <div className="mt-8 flex gap-3">
              <button onClick={() => setReport(null)} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all">Close</button>
              <button 
                onClick={() => {
                  alert("Notification simulated and sent to parent!");
                  setReport(null);
                }}
                className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
              >
                Send to {config.name}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParentNotificationCenter;
