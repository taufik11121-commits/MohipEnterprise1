
import React, { useMemo, useState, useEffect } from 'react';
import { Transaction, Product, Party, User } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { DollarSign, AlertCircle, TrendingUp, Sparkles, User as UserIcon, Printer } from 'lucide-react';
import { getFinancialInsights } from '../services/geminiService';

interface Props {
  transactions: Transaction[];
  products: Product[];
  parties: Party[];
  users: User[];
}

const Dashboard: React.FC<Props> = ({ transactions, products, parties, users }) => {
  const [aiInsight, setAiInsight] = useState<string>('Initializing System Intelligence...');

  useEffect(() => {
    const fetchInsights = async () => {
      const insight = await getFinancialInsights(transactions, products, parties);
      setAiInsight(insight || 'No data available for analysis.');
    };
    fetchInsights();
  }, [transactions, products, parties]);

  const metrics = useMemo(() => {
    const totalSales = transactions.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const totalCollected = transactions.reduce((acc, curr) => acc + curr.paidAmount, 0);
    const totalDue = transactions.reduce((acc, curr) => acc + curr.dueAmount, 0);
    return { totalSales, totalCollected, totalDue };
  }, [transactions]);

  const salesByUser = useMemo(() => {
    const map = new Map();
    transactions.forEach(t => {
      const current = map.get(t.userId) || 0;
      map.set(t.userId, current + t.totalAmount);
    });
    return Array.from(map.entries()).map(([uid, sales]) => ({
      name: users.find(u => u.id === uid)?.username || 'Unknown User',
      sales
    }));
  }, [transactions, users]);

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 printable-area">
      <div className="no-print flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">Executive Dashboard</h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Real-time Performance Metrics</p>
        </div>
        <button onClick={handlePrintReport} className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-slate-900 text-slate-900 rounded-xl font-black text-xs hover:bg-slate-900 hover:text-white transition-all shadow-sm">
          <Printer size={16} /> Print Operational Summary
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <MetricCard label="Company Sales" value={metrics.totalSales} color="blue" icon={<TrendingUp size={20} />} />
        <MetricCard label="Cash Collected" value={metrics.totalCollected} color="emerald" icon={<DollarSign size={20} />} />
        <MetricCard label="Total Dues" value={metrics.totalDue} color="rose" icon={<AlertCircle size={20} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <h4 className="font-black text-slate-800 uppercase tracking-tight mb-8">User Performance Ledger</h4>
          <div className="space-y-4">
            {salesByUser.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-slate-500 font-black border border-slate-200">
                    {item.name.charAt(0)}
                  </div>
                  <div>
                    <span className="block text-sm font-black text-slate-800 uppercase">{item.name}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Active Sales Agent</span>
                  </div>
                </div>
                <span className="text-lg font-black text-indigo-600">${item.sales.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 p-8 rounded-2xl shadow-xl shadow-slate-200 relative overflow-hidden group">
          <Sparkles className="absolute -right-10 -bottom-10 text-white/5" size={240} />
          <div className="flex items-center gap-3 mb-6 relative">
            <div className="p-2 bg-white/10 rounded-lg"><Sparkles className="text-indigo-400" size={24} /></div>
            <h4 className="text-xl font-black text-white uppercase tracking-tight">AI Insights</h4>
          </div>
          <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed whitespace-pre-wrap relative bg-white/5 p-6 rounded-xl border border-white/10">
            {aiInsight}
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: number; color: string; icon: React.ReactNode }> = ({ label, value, color, icon }) => {
  const colorMap: any = {
    blue: 'text-white bg-slate-900',
    emerald: 'text-emerald-700 bg-emerald-50 border-emerald-100',
    rose: 'text-rose-700 bg-rose-50 border-rose-100',
  };

  return (
    <div className={`p-8 rounded-2xl shadow-sm border flex items-center gap-6 transition-transform hover:scale-[1.02] ${colorMap[color]}`}>
      <div className={`p-4 rounded-xl bg-white/10`}>{icon}</div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-2 opacity-60">{label}</p>
        <h3 className="text-3xl font-black tracking-tighter">${value.toLocaleString()}</h3>
      </div>
    </div>
  );
};

export default Dashboard;
