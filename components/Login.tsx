
import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Lock, User as UserIcon, Mail, CheckCircle2, AlertTriangle } from 'lucide-react';

interface Props {
  onLogin: (user: any) => void;
}

const Login: React.FC<Props> = () => {
  // Set default email to taufik11121@gmail.com as requested
  const [email, setEmail] = useState('taufik11121@gmail.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      // Logic: If user enters just "Admin", we append the domain. 
      // If it's the default email (taufik11121@gmail.com), it already includes @.
      const loginEmail = email.includes('@') ? email : `${email.toLowerCase()}@mohip.com`;
      await signInWithEmailAndPassword(auth, loginEmail, password);
    } catch (err: any) {
      console.error(err);
      setError('Access Denied: Invalid cloud credentials or unauthorized device.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-800/10 transition-all hover:shadow-indigo-500/10">
        <div className="bg-slate-900 p-10 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Lock size={120} className="text-indigo-500" />
          </div>
          <div className="relative z-10">
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase">Mohip Enterprise</h1>
            <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-2">Cloud Ledger Management v3.0</p>
          </div>
        </div>

        <div className="p-10">
          {!isRequesting ? (
            <form onSubmit={handleLogin} className="space-y-6">
              {error && (
                <div className="p-4 bg-rose-50 text-rose-600 text-xs font-bold rounded-xl border border-rose-100 flex items-center gap-3">
                  <AlertTriangle size={16} />
                  {error}
                </div>
              )}
              
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Operator ID / Email</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input
                    type="text"
                    required
                    className="w-full pl-12 pr-4 h-12 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 outline-none font-bold text-slate-800 transition-all"
                    placeholder="Enter Username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Security Key</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input
                    type="password"
                    required
                    className="w-full pl-12 pr-4 h-12 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 outline-none font-bold text-slate-800 transition-all"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Authorize Cloud Entry'}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsRequesting(true)}
                  className="text-[10px] text-slate-400 hover:text-indigo-600 font-black uppercase tracking-widest"
                >
                  New Device Access Application
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
               <h2 className="text-xl font-black text-slate-800 text-center uppercase tracking-tight">Access Request</h2>
               {requestSent ? (
                <div className="flex flex-col items-center justify-center py-6 text-emerald-600">
                  <CheckCircle2 size={48} className="mb-2" />
                  <p className="font-black uppercase tracking-tight">Syncing Request...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <input type="email" required className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 outline-none font-medium" placeholder="Official Email" />
                  <button onClick={() => setRequestSent(true)} className="w-full h-12 bg-slate-900 text-white font-bold rounded-xl shadow-lg">Submit to Admin</button>
                  <button onClick={() => setIsRequesting(false)} className="w-full text-slate-400 text-xs font-bold uppercase tracking-widest">Back to Login</button>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="p-4 bg-slate-50 text-center border-t border-slate-100">
          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">End-to-End Encrypted Infrastructure</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
