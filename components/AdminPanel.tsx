
import React, { useMemo, useState } from 'react';
import { AttendanceLog, LogType } from '../types';
import { Users, Clock, MapPin, Download, Filter, Search, TrendingUp, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';

interface AdminPanelProps {
  logs: AttendanceLog[];
}

const AdminPanel: React.FC<AdminPanelProps> = ({ logs }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const stats = useMemo(() => {
    const today = new Date().setHours(0,0,0,0);
    const todayLogs = logs.filter(l => new Date(l.timestamp).setHours(0,0,0,0) === today);
    const activeStaff = new Set(todayLogs.filter(l => l.type === LogType.CLOCK_IN).map(l => l.userName));
    const uniqueUsers = new Set(logs.map(l => l.userName));
    
    return {
      totalUsers: uniqueUsers.size,
      activeToday: activeStaff.size,
      totalEntries: logs.length,
      averageAccuracy: logs.length > 0 ? (logs.reduce((acc, l) => acc + l.location.accuracy, 0) / logs.length).toFixed(1) : '0'
    };
  }, [logs]);

  const filteredLogs = logs.filter(log => 
    log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.aiDescription?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportData = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Name,Type,Time,Latitude,Longitude,Accuracy,AI Verification\n"
      + logs.map(l => `${l.userName},${l.type},${new Date(l.timestamp).toLocaleString()},${l.location.latitude},${l.location.longitude},${l.location.accuracy},"${l.aiDescription}"`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `geoclock_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Admin Console</h2>
          <p className="text-slate-500 font-medium">Monitoring {stats.totalUsers} employees across organization</p>
        </div>
        <button 
          onClick={exportData}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
        >
          <Download className="w-5 h-5" />
          Export Report
        </button>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="p-3 bg-blue-50 text-blue-600 w-fit rounded-2xl mb-4">
            <Users className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Total Staff</p>
          <p className="text-3xl font-black text-slate-800">{stats.totalUsers}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="p-3 bg-emerald-50 text-emerald-600 w-fit rounded-2xl mb-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Active Now</p>
          <div className="flex items-center gap-2">
            <p className="text-3xl font-black text-slate-800">{stats.activeToday}</p>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">LIVE</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="p-3 bg-amber-50 text-amber-600 w-fit rounded-2xl mb-4">
            <MapPin className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Avg Accuracy</p>
          <p className="text-3xl font-black text-slate-800">±{stats.averageAccuracy}m</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="p-3 bg-violet-50 text-violet-600 w-fit rounded-2xl mb-4">
            <Clock className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Total Logs</p>
          <p className="text-3xl font-black text-slate-800">{stats.totalEntries}</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Logs Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between gap-4 bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                Audit Logs
              </h3>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search staff or verification..."
                  className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full md:w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Employee</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Time</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredLogs.length > 0 ? filteredLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-xs">
                            {log.userName.charAt(0)}
                          </div>
                          <span className="font-bold text-slate-700">{log.userName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black ${
                          log.type === LogType.CLOCK_IN ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}>
                          {log.type === LogType.CLOCK_IN ? 'IN' : 'OUT'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold text-slate-600">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        <div className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleDateString()}</div>
                      </td>
                      <td className="px-6 py-4">
                        <a 
                          href={`https://www.google.com/maps?q=${log.location.latitude},${log.location.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 hover:bg-white rounded-lg text-slate-400 hover:text-indigo-600 transition-colors inline-block"
                        >
                          <MapPin className="w-4 h-4" />
                        </a>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-medium">
                        No activity found for current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Insights */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Compliance Alerts
            </h4>
            <div className="space-y-3">
              {logs.filter(l => l.location.accuracy > 100).length > 0 ? (
                logs.filter(l => l.location.accuracy > 100).slice(0, 3).map(l => (
                  <div key={l.id} className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-3">
                    <AlertTriangleIcon className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-amber-800">Low GPS Accuracy</p>
                      <p className="text-[10px] text-amber-600 truncate">{l.userName} reported ±{Math.round(l.location.accuracy)}m</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 text-xs">
                   All current sessions meet location accuracy standards.
                </div>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-6 text-white shadow-xl shadow-indigo-100">
            <h4 className="font-bold mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-indigo-200" />
              AI Visual Guard
            </h4>
            <p className="text-xs text-indigo-100 leading-relaxed mb-4">
              All photo verifications are analyzed in real-time to prevent spoofing and ensure office presence.
            </p>
            <div className="space-y-2">
               <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-300 w-[94%]"></div>
               </div>
               <div className="flex justify-between text-[10px] font-bold">
                 <span>System Health</span>
                 <span>94% Trust Score</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AlertTriangleIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
);

export default AdminPanel;
