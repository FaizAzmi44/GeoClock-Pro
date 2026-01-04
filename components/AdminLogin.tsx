
import React, { useState } from 'react';
import { ShieldCheck, Lock, X, AlertCircle, ArrowRight } from 'lucide-react';

interface AdminLoginProps {
  onSuccess: () => void;
  onClose: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, onClose }) => {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Default demo password
    if (passcode === 'admin123') {
      onSuccess();
    } else {
      setError(true);
      setPasscode('');
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className={`bg-white rounded-[2rem] shadow-2xl w-full max-w-sm overflow-hidden transform transition-all duration-300 ${error ? 'animate-shake' : ''}`}>
        <div className="relative p-8 text-center">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-10 h-10" />
          </div>

          <h3 className="text-2xl font-black text-slate-800 mb-2">Admin Portal</h3>
          <p className="text-slate-500 text-sm mb-8">Enter administrative passcode to access enterprise tracking.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                autoFocus
                type="password"
                placeholder="Passcode (Try: admin123)"
                className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl text-lg font-bold focus:outline-none transition-all ${error ? 'border-rose-400 text-rose-500' : 'border-slate-100 focus:border-indigo-500'}`}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
              />
            </div>

            {error && (
              <div className="flex items-center justify-center gap-2 text-rose-500 text-xs font-bold animate-in slide-in-from-top-1">
                <AlertCircle className="w-3 h-3" />
                Invalid passcode. Please try again.
              </div>
            )}

            <button 
              type="submit"
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              Unlock Access
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          <p className="mt-8 text-[10px] text-slate-400 uppercase font-black tracking-widest">
            Identity Protection Active
          </p>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.2s cubic-bezier(.36,.07,.19,.97) both;
        }
      `}</style>
    </div>
  );
};

export default AdminLogin;
