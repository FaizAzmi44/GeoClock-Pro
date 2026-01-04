
import React, { useState, useEffect, useCallback } from 'react';
import { LogType, AttendanceLog, UserRole } from './types';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import AdminLogin from './components/AdminLogin';
import { Clock, History, LayoutDashboard, Settings, ShieldCheck, Users, LogOut, User as UserIcon } from 'lucide-react';

const App: React.FC = () => {
  const [logs, setLogs] = useState<AttendanceLog[]>([]);
  const [currentStatus, setCurrentStatus] = useState<LogType | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'admin'>('dashboard');
  const [userName, setUserName] = useState<string>('');
  const [role, setRole] = useState<UserRole>(UserRole.USER);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  // Load state from local storage on mount
  useEffect(() => {
    const savedLogs = localStorage.getItem('attendance_logs');
    const savedStatus = localStorage.getItem('current_status');
    const savedUser = localStorage.getItem('user_name');
    
    if (savedLogs) setLogs(JSON.parse(savedLogs));
    if (savedStatus) setCurrentStatus(savedStatus as LogType);
    if (savedUser) setUserName(savedUser);
    else {
      const name = prompt("Please enter your Employee Name to start:") || 'Employee-' + Math.floor(Math.random() * 1000);
      setUserName(name);
      localStorage.setItem('user_name', name);
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('attendance_logs', JSON.stringify(logs));
    if (currentStatus) localStorage.setItem('current_status', currentStatus);
    else localStorage.removeItem('current_status');
  }, [logs, currentStatus]);

  const handleAddLog = useCallback((newLog: AttendanceLog) => {
    setLogs(prev => [newLog, ...prev]);
    setCurrentStatus(newLog.type === LogType.CLOCK_IN ? LogType.CLOCK_IN : null);
  }, []);

  const handleAdminAccess = () => {
    if (isAdminAuthenticated) {
      setActiveTab('admin');
    } else {
      setShowLogin(true);
    }
  };

  const handleLogout = () => {
    setIsAdminAuthenticated(false);
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row text-slate-900 bg-slate-50">
      {/* Sidebar Navigation */}
      <nav className={`w-full md:w-64 border-b md:border-r flex-shrink-0 flex md:flex-col items-center p-4 transition-colors duration-300 ${activeTab === 'admin' ? 'bg-indigo-900 border-indigo-800 text-white' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-2 mb-0 md:mb-10 mr-auto md:mr-0">
          <div className={`p-2 rounded-lg ${activeTab === 'admin' ? 'bg-white text-indigo-900' : 'bg-indigo-600 text-white'}`}>
            <Clock className="w-6 h-6" />
          </div>
          <h1 className={`text-xl font-bold tracking-tight ${activeTab === 'admin' ? 'text-white' : 'text-slate-800'}`}>
            GeoClock<span className={activeTab === 'admin' ? 'text-indigo-300' : 'text-indigo-600'}>Pro</span>
          </h1>
        </div>
        
        <div className="flex md:flex-col gap-2 w-auto md:w-full">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 w-full ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700 font-medium' : (activeTab === 'admin' ? 'hover:bg-white/10 text-indigo-200' : 'text-slate-500 hover:bg-slate-50')}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="hidden md:inline">Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 w-full ${activeTab === 'history' ? 'bg-indigo-50 text-indigo-700 font-medium' : (activeTab === 'admin' ? 'hover:bg-white/10 text-indigo-200' : 'text-slate-500 hover:bg-slate-50')}`}
          >
            <History className="w-5 h-5" />
            <span className="hidden md:inline">My Logs</span>
          </button>
          <button 
            onClick={handleAdminAccess}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 w-full ${activeTab === 'admin' ? 'bg-white/10 text-white font-medium border border-white/20' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <ShieldCheck className="w-5 h-5" />
            <span className="hidden md:inline">Admin Panel</span>
          </button>
        </div>

        <div className="mt-auto hidden md:block w-full space-y-4">
           <div className={`p-4 rounded-2xl border ${activeTab === 'admin' ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'}`}>
              <p className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${activeTab === 'admin' ? 'text-indigo-300' : 'text-slate-400'}`}>Identity</p>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activeTab === 'admin' ? 'bg-indigo-400 text-indigo-900' : 'bg-indigo-600 text-white'}`}>
                  <UserIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-bold truncate ${activeTab === 'admin' ? 'text-white' : 'text-slate-800'}`}>{userName}</p>
                  <p className={`text-[10px] ${activeTab === 'admin' ? 'text-indigo-300' : 'text-slate-500'}`}>Staff Member</p>
                </div>
              </div>
           </div>

           {isAdminAuthenticated && activeTab === 'admin' && (
             <button 
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-indigo-200 hover:bg-white/10 w-full transition-all"
             >
               <LogOut className="w-5 h-5" />
               Exit Admin
             </button>
           )}
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        {activeTab === 'admin' && isAdminAuthenticated ? (
          <AdminPanel logs={logs} />
        ) : (
          <Dashboard 
            userName={userName}
            currentStatus={currentStatus} 
            logs={logs.filter(l => l.userName === userName)} 
            onAddLog={handleAddLog} 
            view={activeTab as 'dashboard' | 'history'}
          />
        )}
      </main>

      {showLogin && (
        <AdminLogin 
          onSuccess={() => {
            setIsAdminAuthenticated(true);
            setActiveTab('admin');
            setShowLogin(false);
          }}
          onClose={() => setShowLogin(false)}
        />
      )}
    </div>
  );
};

export default App;
