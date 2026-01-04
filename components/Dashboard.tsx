
import React, { useState, useEffect } from 'react';
import { LogType, AttendanceLog, GeoLocation } from '../types';
import { analyzeVerificationPhoto, generateDailySummary } from '../services/gemini';
import CameraCapture from './CameraCapture';
import { 
  Clock, 
  MapPin, 
  Camera, 
  ChevronRight, 
  ShieldCheck, 
  ExternalLink,
  Loader2,
  Calendar,
  Zap,
  CheckCircle2,
  AlertTriangle,
  History
} from 'lucide-react';

interface DashboardProps {
  // Added userName to props to satisfy AttendanceLog interface requirements
  userName: string;
  currentStatus: LogType | null;
  logs: AttendanceLog[];
  onAddLog: (log: AttendanceLog) => void;
  view: 'dashboard' | 'history';
}

const Dashboard: React.FC<DashboardProps> = ({ userName, currentStatus, logs, onAddLog, view }) => {
  const [showCamera, setShowCamera] = useState(false);
  const [pendingType, setPendingType] = useState<LogType | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [dailySummary, setDailySummary] = useState<string>('');
  const [currentLocation, setCurrentLocation] = useState<GeoLocation | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  const isClockedIn = currentStatus === LogType.CLOCK_IN;

  // Continuously track location using watchPosition
  useEffect(() => {
    let watchId: number;
    
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setCurrentLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy
          });
          setLocationError(null);
        },
        (err) => {
          const errMsg = err.message || "Unable to retrieve location.";
          console.error("Location tracking error:", errMsg);
          setLocationError(errMsg);
        },
        { 
          enableHighAccuracy: true,
          timeout: 10000, 
          maximumAge: 0
        }
      );
    } else {
      setLocationError("Geolocation is not supported by this browser.");
    }

    return () => {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []); // Run once on mount to establish the live watcher

  // Fetch AI summary when logs change
  useEffect(() => {
    const today = new Date().setHours(0,0,0,0);
    const todaysLogs = logs.filter(l => new Date(l.timestamp).setHours(0,0,0,0) === today);
    if (todaysLogs.length > 0) {
      generateDailySummary(todaysLogs).then(setDailySummary);
    }
  }, [logs]);

  const handleAction = (type: LogType) => {
    setPendingType(type);
    setShowCamera(true);
  };

  const handlePhotoCaptured = async (photoBase64: string) => {
    setIsProcessing(true);
    try {
      let finalLocation: GeoLocation;
      
      // We use the most recent location from our watcher, or fallback to a fresh fetch if needed
      if (currentLocation && currentLocation.accuracy < 100) {
        finalLocation = currentLocation;
      } else {
        const posPromise = new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { 
            enableHighAccuracy: true,
            timeout: 15000, 
            maximumAge: 0
          });
        });
        const position = await posPromise;
        finalLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
      }

      // AI Analysis
      const aiDescription = await analyzeVerificationPhoto(photoBase64);

      // Added userName here to fix the missing property error on line 115
      const newLog: AttendanceLog = {
        id: Math.random().toString(36).substr(2, 9),
        userName,
        type: pendingType!,
        timestamp: Date.now(),
        location: finalLocation,
        photoBase64,
        aiDescription
      };

      onAddLog(newLog);
      setShowCamera(false);
    } catch (err: any) {
      const message = err?.message || "Verification failed. Please check camera and location permissions.";
      console.error("Verification Error:", err);
      alert(`Verification Failed: ${message}`);
    } finally {
      setIsProcessing(false);
      setPendingType(null);
    }
  };

  if (view === 'history') {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Attendance History</h2>
            <p className="text-slate-500">Comprehensive log of all verification events.</p>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 bg-white px-4 py-2 rounded-xl border border-slate-200">
            <Calendar className="w-4 h-4" />
            Last 30 Days
          </div>
        </header>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Time</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.length > 0 ? logs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      log.type === LogType.CLOCK_IN ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${log.type === LogType.CLOCK_IN ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      {log.type === LogType.CLOCK_IN ? 'IN' : 'OUT'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-slate-700">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="text-xs text-slate-400">
                      {new Date(log.timestamp).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <a 
                      href={`https://www.google.com/maps?q=${log.location.latitude},${log.location.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-sm text-indigo-600 hover:underline font-medium"
                    >
                      <MapPin className="w-4 h-4" />
                      View Map
                    </a>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                        <img src={log.photoBase64} alt="Proof" className="w-full h-full object-cover" />
                      </div>
                      <div className="text-xs text-slate-500 max-w-[150px] italic">
                        "{log.aiDescription || 'No description'}"
                      </div>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-slate-400">
                    <History className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    No attendance logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Summary */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:scale-110 transition-transform duration-700"></div>
          
          <div className="relative z-10">
            <h2 className="text-indigo-100 text-sm font-semibold uppercase tracking-widest mb-1">Current Session</h2>
            <div className="flex items-end gap-3 mb-6">
              <span className="text-4xl font-black tracking-tight">
                {isClockedIn ? 'In Progress' : 'At Leisure'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
                <p className="text-xs text-indigo-100 mb-1 opacity-80 flex items-center gap-1.5">
                  Live GPS Accuracy
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                </p>
                <div className="text-lg font-bold flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  {currentLocation ? `±${Math.round(currentLocation.accuracy)}m` : locationError ? 'Error' : 'Detecting...'}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
                <p className="text-xs text-indigo-100 mb-1 opacity-80">Daily AI Summary</p>
                <div className="text-sm font-medium leading-tight line-clamp-2">
                   {dailySummary || 'Waiting for activity...'}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full md:w-80 bg-white rounded-3xl border border-slate-200 p-8 flex flex-col items-center justify-center text-center">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-all duration-500 ${isClockedIn ? 'bg-emerald-50 text-emerald-600 shadow-inner' : 'bg-slate-50 text-slate-300'}`}>
            <CheckCircle2 className={`w-12 h-12 ${isClockedIn ? 'scale-100' : 'scale-75 opacity-50'}`} />
          </div>
          <h3 className="font-bold text-slate-800 text-lg mb-1">
            {isClockedIn ? 'Verification Active' : 'Waiting for Action'}
          </h3>
          <p className="text-sm text-slate-500 px-4">
            {isClockedIn 
              ? 'Tracking live coordinates and verifying ID.' 
              : 'Securely clock in to start your session.'}
          </p>
        </div>
      </div>

      {/* Main Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          onClick={() => handleAction(LogType.CLOCK_IN)}
          disabled={isClockedIn || isProcessing}
          className={`flex flex-col items-center justify-center p-8 rounded-3xl border-2 transition-all duration-300 ${
            isClockedIn 
              ? 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed opacity-60' 
              : 'bg-white border-indigo-100 text-indigo-600 hover:border-indigo-600 hover:bg-indigo-50 shadow-sm group'
          }`}
        >
          <div className={`p-4 rounded-2xl mb-4 transition-colors ${isClockedIn ? 'bg-slate-100' : 'bg-indigo-100 group-hover:bg-indigo-600 group-hover:text-white'}`}>
            <Clock className="w-8 h-8" />
          </div>
          <span className="text-xl font-bold">Clock In</span>
          <p className="text-sm mt-1 opacity-60 text-center">Start a new verified work session</p>
        </button>

        <button
          onClick={() => handleAction(LogType.CLOCK_OUT)}
          disabled={!isClockedIn || isProcessing}
          className={`flex flex-col items-center justify-center p-8 rounded-3xl border-2 transition-all duration-300 ${
            !isClockedIn 
              ? 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed opacity-60' 
              : 'bg-white border-rose-100 text-rose-600 hover:border-rose-600 hover:bg-rose-50 shadow-sm group'
          }`}
        >
          <div className={`p-4 rounded-2xl mb-4 transition-colors ${!isClockedIn ? 'bg-slate-100' : 'bg-rose-100 group-hover:bg-rose-600 group-hover:text-white'}`}>
            <ShieldCheck className="w-8 h-8" />
          </div>
          <span className="text-xl font-bold">Clock Out</span>
          <p className="text-sm mt-1 opacity-60 text-center">End current session and verify location</p>
        </button>
      </div>

      {showCamera && (
        <CameraCapture 
          onCapture={handlePhotoCaptured} 
          onClose={() => setShowCamera(false)} 
        />
      )}

      {isProcessing && (
        <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white p-10 rounded-3xl shadow-2xl border border-slate-100 flex flex-col items-center max-w-sm text-center">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
            <p className="text-xl font-bold text-slate-800">Finalizing Entry</p>
            <p className="text-sm text-slate-500 mt-2">Uploading metadata and performing AI visual analysis...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
