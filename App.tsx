
import React, { useState, useCallback } from 'react';
import Timer from './components/Timer';
import SchedulePlanner from './components/SchedulePlanner';
import ParentNotificationCenter from './components/ParentNotificationCenter';
import DoubtEngine from './components/DoubtEngine';
import Messenger from './components/Messenger';
import { StudySession, Contact } from './types';
import { generateStudyReport } from './services/geminiService';

type Tab = 'focus' | 'doubts' | 'social' | 'planner';

const DEFAULT_CONTACTS: Contact[] = [
  { id: '1', name: 'Mom', role: 'Parent', avatar: '👩‍🦱' },
  { id: '3', name: 'Rahul', role: 'Friend', avatar: '👦' },
];

const App: React.FC = () => {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('focus');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [contacts, setContacts] = useState<Contact[]>(DEFAULT_CONTACTS);
  const [notificationLogs, setNotificationLogs] = useState<{to: string, msg: string, time: number}[]>([]);

  const handleSessionComplete = useCallback((session: StudySession) => {
    setSessions(prev => [session, ...prev]);
  }, []);

  const handleHourlyNotification = useCallback(async () => {
    if (notificationsEnabled && contacts.length > 0) {
      const toast = document.createElement('div');
      toast.className = 'fixed top-6 right-6 bg-indigo-600 text-white px-6 py-4 rounded-2xl shadow-2xl z-[100] animate-in slide-in-from-right-10 duration-300 flex items-center';
      toast.innerHTML = `
        <div class="flex items-center space-x-3">
          <svg class="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <p class="font-bold">Broadcasting Hourly Update...</p>
        </div>
      `;
      document.body.appendChild(toast);

      for (const contact of contacts) {
        const report = await generateStudyReport(sessions, contact.name);
        setNotificationLogs(prev => [{ to: contact.name, msg: report || '', time: Date.now() }, ...prev]);
      }

      setTimeout(() => {
        toast.innerHTML = `
          <svg class="w-6 h-6 mr-3 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <div>
            <p class="font-bold">Broadcast Complete</p>
            <p class="text-xs opacity-80">Updated ${contacts.length} contacts.</p>
          </div>
        `;
        setTimeout(() => {
          toast.classList.add('animate-out', 'fade-out', 'duration-300');
          setTimeout(() => toast.remove(), 300);
        }, 3000);
      }, 1000);
    }
  }, [notificationsEnabled, contacts, sessions]);

  const showInstallInfo = () => {
    alert("To install this as an App (APK) on Android:\n1. Open this page in Chrome\n2. Tap the three dots (Menu)\n3. Tap 'Add to Home screen'\n\nOn iOS:\n1. Tap 'Share'\n2. Scroll down and tap 'Add to Home Screen'");
  };

  const navItems = [
    { id: 'focus', icon: '⏱️', label: 'Focus Room' },
    { id: 'doubts', icon: '💡', label: 'Doubt Engine' },
    { id: 'social', icon: '💬', label: 'Social Hub' },
    { id: 'planner', icon: '📅', label: 'Schedule' },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      <aside className="w-24 md:w-64 bg-white border-r border-slate-100 flex flex-col items-center md:items-stretch py-8 px-4 fixed h-full z-50">
        <div className="flex items-center space-x-3 mb-12 px-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
          </div>
          <span className="hidden md:block text-xl font-bold tracking-tight text-slate-800">StudyLink <span className="text-indigo-600">AI</span></span>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as Tab)}
              className={`w-full flex items-center space-x-3 p-4 rounded-2xl transition-all ${activeTab === item.id ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="hidden md:block font-semibold">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto px-4 space-y-4">
           <button 
              onClick={showInstallInfo}
              className="w-full hidden md:flex items-center justify-center space-x-2 py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              <span>Install as App</span>
           </button>
           <div className="bg-slate-50 rounded-2xl p-4 hidden md:block">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Sync Status</p>
              <div className="flex items-center space-x-2">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                 <span className="text-xs text-slate-600 font-medium">{contacts.length} Contacts Active</span>
              </div>
           </div>
        </div>
      </aside>

      <main className="flex-1 ml-24 md:ml-64 p-8 min-h-screen">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 capitalize">{activeTab} Dashboard</h1>
            <p className="text-slate-500">Managing your focus and communication.</p>
          </div>
          <div className="flex items-center space-x-4">
             <button 
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl border transition-all ${notificationsEnabled ? 'border-emerald-200 bg-emerald-50 text-emerald-600' : 'border-slate-200 bg-slate-100 text-slate-400'}`}
              >
                <div className={`w-2 h-2 rounded-full ${notificationsEnabled ? 'bg-emerald-500' : 'bg-slate-400'}`}></div>
                <span className="text-sm font-bold">Auto-Social Broadcast</span>
              </button>
          </div>
        </header>

        <div className="h-[calc(100vh-200px)]">
          {activeTab === 'focus' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
              <div className="lg:col-span-4 h-fit">
                <Timer onSessionComplete={handleSessionComplete} onHourlyNotification={handleHourlyNotification} />
              </div>
              <div className="lg:col-span-8 flex flex-col space-y-8">
                 <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="text-xl font-bold mb-4">Focus Statistics</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                       <div className="p-4 bg-indigo-50 rounded-2xl">
                          <p className="text-xs font-bold text-indigo-400 uppercase mb-1">Total</p>
                          <p className="text-2xl font-bold text-indigo-700">{Math.floor(sessions.reduce((acc, s) => acc + s.duration, 0) / 60)}m</p>
                       </div>
                       <div className="p-4 bg-emerald-50 rounded-2xl">
                          <p className="text-xs font-bold text-emerald-400 uppercase mb-1">Sessions</p>
                          <p className="text-2xl font-bold text-emerald-700">{sessions.length}</p>
                       </div>
                       <div className="p-4 bg-amber-50 rounded-2xl">
                          <p className="text-xs font-bold text-amber-400 uppercase mb-1">Avg Focus</p>
                          <p className="text-2xl font-bold text-amber-700">{sessions.length ? Math.floor(sessions.reduce((acc, s) => acc + (s.duration/60), 0) / sessions.length) : 0}m</p>
                       </div>
                       <div className="p-4 bg-rose-50 rounded-2xl">
                          <p className="text-xs font-bold text-rose-400 uppercase mb-1">Breaks</p>
                          <p className="text-2xl font-bold text-rose-700">{Math.floor(sessions.length / 2)}</p>
                       </div>
                    </div>
                 </div>

                 <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex-1 overflow-y-auto custom-scrollbar">
                    <h3 className="text-xl font-bold mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      Recent Broadcast History
                    </h3>
                    <div className="space-y-3">
                      {notificationLogs.length === 0 ? (
                        <p className="text-slate-400 italic text-sm text-center py-10">No broadcasts sent yet. Start studying!</p>
                      ) : (
                        notificationLogs.map((log, i) => (
                          <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start space-x-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 text-xs font-bold">SENT</div>
                            <div className="flex-1">
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-bold text-slate-700 text-sm">To: {log.to}</span>
                                <span className="text-[10px] text-slate-400">{new Date(log.time).toLocaleTimeString()}</span>
                              </div>
                              <p className="text-xs text-slate-600 leading-relaxed italic">"{log.msg}"</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'doubts' && <DoubtEngine />}
          
          {activeTab === 'social' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
              <div className="lg:col-span-12">
                <Messenger contacts={contacts} setContacts={setContacts} />
              </div>
            </div>
          )}

          {activeTab === 'planner' && <SchedulePlanner />}
        </div>
      </main>
    </div>
  );
};

export default App;
