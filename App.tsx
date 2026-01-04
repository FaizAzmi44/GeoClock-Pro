
import React, { useState, useEffect, useCallback } from 'react';
import { LogType, AttendanceLog, GeoLocation } from './types';
import Dashboard from './components/Dashboard';
import { Clock, History, LayoutDashboard, Settings, MapPin, Camera, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [logs, setLogs] = useState<AttendanceLog[]>([]);
  const [currentStatus, setCurrentStatus] = useState<LogType | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');

  // Load state from local storage on mount
  useEffect(() => {
    const savedLogs = localStorage.getItem('attendance_logs');
    const savedStatus = localStorage.getItem('current_status');
    if (savedLogs) setLogs(JSON.parse(savedLogs));
    if (savedStatus) setCurrentStatus(savedStatus as LogType);
  }, []);

  // Save to local storage whenever state changes
  useEffect(() => {
    localStorage.setItem('attendance_logs', JSON.stringify(logs));
    if (currentStatus) localStorage.setItem('current_status', currentStatus);
    else localStorage.removeItem('current_status');
  }, [logs, currentStatus]);

  const handleAddLog = useCallback((newLog: AttendanceLog) => {
    setLogs(prev => [newLog, ...prev]);
    setCurrentStatus(newLog.type === LogType.CLOCK_IN ? LogType.CLOCK_IN : null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col md:flex-row text-slate-900">
      {/* Sidebar Navigation */}
      <nav className="w-full md:w-64 bg-white border-b md:border-r border-slate-200 flex-shrink-0 flex md:flex-col items-center p-4">
        <div className="flex items-center gap-2 mb-0 md:mb-10 mr-auto md:mr-0">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Clock className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">GeoClock<span className="text-indigo-600">Pro</span></h1>
        </div>
        
        <div className="flex md:flex-col gap-2 w-auto md:w-full">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 w-full ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="hidden md:inline">Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 w-full ${activeTab === 'history' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`}
          >
            <History className="w-5 h-5" />
            <span className="hidden md:inline">Logs</span>
          </button>
        </div>

        <div className="mt-auto hidden md:block w-full">
           <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Status</p>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${currentStatus === LogType.CLOCK_IN ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                <span className="text-sm font-medium text-slate-700">
                  {currentStatus === LogType.CLOCK_IN ? 'Clocked In' : 'Clocked Out'}
                </span>
              </div>
           </div>
           <button className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-700 w-full transition-all">
             <Settings className="w-5 h-5" />
             Settings
           </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50/50">
        <Dashboard 
          currentStatus={currentStatus} 
          logs={logs} 
          onAddLog={handleAddLog} 
          view={activeTab}
        />
      </main>
    </div>
  );
};

export default App;
