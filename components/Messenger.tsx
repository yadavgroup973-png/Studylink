
import React, { useState, useEffect, useRef } from 'react';
import { Contact, Message } from '../types';
import { getSimulatedChatResponse } from '../services/geminiService';

interface MessengerProps {
  contacts: Contact[];
  setContacts: React.Dispatch<React.SetStateAction<Contact[]>>;
}

const Messenger: React.FC<MessengerProps> = ({ contacts, setContacts }) => {
  const [activeContact, setActiveContact] = useState<Contact>(contacts[0] || { id: '0', name: 'None', role: 'Friend', avatar: '👤' });
  const [messages, setMessages] = useState<Record<string, Message[]>>({
    '1': [{ id: 'init', senderId: '1', text: 'Have you finished your Math homework yet?', timestamp: Date.now() - 3600000, isMe: false }],
  });
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New contact form state
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'Parent' | 'Friend'>('Friend');
  const [newAvatar, setNewAvatar] = useState('👤');

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeContact, isTyping]);

  useEffect(() => {
    if (!contacts.find(c => c.id === activeContact.id) && contacts.length > 0) {
      setActiveContact(contacts[0]);
    }
  }, [contacts]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      text: inputText,
      timestamp: Date.now(),
      isMe: true
    };

    const currentHistory = messages[activeContact.id] || [];
    const updatedHistory = [...currentHistory, userMsg];
    
    setMessages(prev => ({
      ...prev,
      [activeContact.id]: updatedHistory
    }));
    setInputText('');
    setIsTyping(true);

    try {
      const response = await getSimulatedChatResponse(activeContact, inputText, updatedHistory);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        senderId: activeContact.id,
        text: response || "...",
        timestamp: Date.now(),
        isMe: false
      };
      setMessages(prev => ({
        ...prev,
        [activeContact.id]: [...(prev[activeContact.id] || []), aiMsg]
      }));
    } finally {
      setIsTyping(false);
    }
  };

  const handleAddContact = () => {
    if (!newName.trim()) return;
    const newContact: Contact = {
      id: Math.random().toString(36).substr(2, 9),
      name: newName,
      role: newRole,
      avatar: newAvatar
    };
    setContacts(prev => [...prev, newContact]);
    setNewName('');
    setShowAddModal(false);
  };

  const activeMessages = messages[activeContact.id] || [];

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-100 flex h-full overflow-hidden relative">
      {/* Sidebar */}
      <div className="w-1/3 border-r border-slate-100 flex flex-col bg-slate-50/50">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="font-bold text-slate-800">Messages</h2>
          <button 
            onClick={() => setShowAddModal(true)}
            className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {contacts.map(c => (
            <button
              key={c.id}
              onClick={() => setActiveContact(c)}
              className={`w-full p-4 flex items-center space-x-3 transition-colors hover:bg-white ${activeContact.id === c.id ? 'bg-white border-r-4 border-indigo-600' : ''}`}
            >
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-xl">
                {c.avatar}
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-bold text-slate-800">{c.name}</p>
                <p className="text-xs text-slate-400">{c.role}</p>
              </div>
            </button>
          ))}
          {contacts.length === 0 && (
            <div className="p-10 text-center text-slate-400 text-xs italic">
              No contacts yet. Click the + button to add friends or family!
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="p-4 border-b border-slate-100 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
            {activeContact.avatar}
          </div>
          <span className="font-bold text-slate-800">{activeContact.name}</span>
          <span className="text-[10px] uppercase font-bold text-slate-400 ml-2 tracking-widest">{activeContact.role}</span>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {activeMessages.map(m => (
            <div key={m.id} className={`flex ${m.isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${m.isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-700 rounded-tl-none'}`}>
                {m.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-slate-50 p-3 rounded-2xl flex space-x-1">
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-75"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          )}
          {activeMessages.length === 0 && (
             <div className="h-full flex items-center justify-center text-slate-300 text-sm italic">
                Start a conversation with {activeContact.name}
             </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 flex space-x-2">
          <input
            type="text"
            placeholder={`Message ${activeContact.name}...`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            disabled={activeContact.id === '0'}
            className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
          />
          <button 
            onClick={handleSend}
            disabled={activeContact.id === '0'}
            className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          </button>
        </div>
      </div>

      {/* Add Contact Modal */}
      {showAddModal && (
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold mb-6">Add New Contact</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Name</label>
                <input 
                  type="text" 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. Uncle Sam"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Role</label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setNewRole('Friend')}
                    className={`flex-1 py-2 rounded-xl border text-sm font-medium transition-all ${newRole === 'Friend' ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                  >
                    Friend
                  </button>
                  <button 
                    onClick={() => setNewRole('Parent')}
                    className={`flex-1 py-2 rounded-xl border text-sm font-medium transition-all ${newRole === 'Parent' ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                  >
                    Parent/Family
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Avatar Emoji</label>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {['👤', '👦', '👧', '👨‍💼', '👩‍🦱', '👴', '👵', '🎓'].map(emoji => (
                    <button 
                      key={emoji}
                      onClick={() => setNewAvatar(emoji)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all ${newAvatar === emoji ? 'bg-indigo-100 border-2 border-indigo-600' : 'bg-slate-50 border border-slate-200'}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-8 flex gap-3">
               <button onClick={() => setShowAddModal(false)} className="flex-1 py-2 text-slate-500 font-bold">Cancel</button>
               <button onClick={handleAddContact} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100">Add Contact</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messenger;
