
import React from 'react';
import { Terminal, Globe, Zap, Cloud, Command, CheckCircle2, Server } from 'lucide-react';

const DeploymentGuide: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900 p-8 rounded-3xl text-white relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-black tracking-tighter uppercase italic">Go Live Protocol</h2>
          <p className="text-indigo-400 font-bold text-xs uppercase tracking-[0.3em] mt-2">Global Infrastructure Deployment</p>
        </div>
        <Zap className="absolute -right-10 -bottom-10 text-white/5" size={240} />
        <Cloud className="absolute left-1/2 -top-10 text-white/5" size={120} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Vercel Option */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center">
              <Globe size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Option 1: Vercel (Recommended)</h3>
              <p className="text-xs font-bold text-slate-400">Fastest and easiest deployment</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 font-mono text-xs text-slate-600">
              <p className="font-bold text-indigo-600 mb-2"># Step 1: Install CLI</p>
              <code className="block bg-slate-900 text-slate-100 p-3 rounded-lg mb-4">npm i -g vercel</code>
              <p className="font-bold text-indigo-600 mb-2"># Step 2: Deploy</p>
              <code className="block bg-slate-900 text-slate-100 p-3 rounded-lg">vercel</code>
            </div>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-xs font-medium text-slate-500">
                <CheckCircle2 size={14} className="text-emerald-500 mt-0.5 shrink-0" />
                Just follow the prompt in your terminal.
              </li>
              <li className="flex items-start gap-2 text-xs font-medium text-slate-500">
                <CheckCircle2 size={14} className="text-emerald-500 mt-0.5 shrink-0" />
                Select "Yes" for all default settings.
              </li>
            </ul>
          </div>
        </div>

        {/* Firebase Hosting Option */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center">
              <Server size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Option 2: Firebase Hosting</h3>
              <p className="text-xs font-bold text-slate-400">Keep everything in one place</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 font-mono text-xs text-slate-600">
              <p className="font-bold text-amber-600 mb-2"># Step 1: Initialize</p>
              <code className="block bg-slate-900 text-slate-100 p-3 rounded-lg mb-4">firebase init hosting</code>
              <p className="font-bold text-amber-600 mb-2"># Step 2: Build & Deploy</p>
              <code className="block bg-slate-900 text-slate-100 p-3 rounded-lg">npm run build && firebase deploy</code>
            </div>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-xs font-medium text-slate-500">
                <CheckCircle2 size={14} className="text-emerald-500 mt-0.5 shrink-0" />
                Public directory: <span className="text-slate-900 font-bold">dist</span>
              </li>
              <li className="flex items-start gap-2 text-xs font-medium text-slate-500">
                <CheckCircle2 size={14} className="text-emerald-500 mt-0.5 shrink-0" />
                Configure as single-page app: <span className="text-slate-900 font-bold">Yes</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-indigo-600 p-8 rounded-3xl text-white flex items-center justify-between shadow-xl shadow-indigo-100">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Terminal size={20} />
          </div>
          <div>
            <h4 className="font-black uppercase tracking-tight italic">PC App (Offline Shortcut)</h4>
            <p className="text-xs font-medium opacity-80">আপনি এই ওয়েব লিঙ্কটিকে Chrome এর "Install App" ফিচারের মাধ্যমে সরাসরি ল্যাপটপে একটি সফটওয়্যার হিসেবেও ব্যবহার করতে পারবেন।</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeploymentGuide;
