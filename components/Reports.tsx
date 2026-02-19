
import React, { useState, useMemo } from 'react';
import { Transaction, Product, Party, User } from '../types';
import { Download, Search, Filter, Calendar, FileText } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  products: Product[];
  parties: Party[];
  users: User[];
}

const Reports: React.FC<Props> = ({ transactions, products, parties, users }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'DUE' | 'PAID'>('ALL');

  const getProductName = (id: string) => products.find(p => p.id === id)?.name || 'Unknown';
  const getPartyName = (id: string) => parties.find(p => p.id === id)?.name || 'Unknown';
  const getUserName = (id: string) => users.find(u => u.id === id)?.username || 'System';

  const filteredData = useMemo(() => {
    return transactions.filter(t => {
      const pName = getPartyName(t.partyId).toLowerCase();
      const prName = getProductName(t.productId).toLowerCase();
      const matchesSearch = pName.includes(searchTerm.toLowerCase()) || prName.includes(searchTerm.toLowerCase());
      
      if (filterType === 'DUE') return matchesSearch && t.dueAmount > 0;
      if (filterType === 'PAID') return matchesSearch && t.dueAmount === 0;
      return matchesSearch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchTerm, filterType, parties, products]);

  const exportToCSV = () => {
    const headers = ['Date', 'Invoice ID', 'Client', 'Product', 'Quantity', 'Unit', 'Total', 'Paid', 'Due', 'Agent'];
    const rows = filteredData.map(t => [
      new Date(t.date).toLocaleDateString(),
      t.id,
      getPartyName(t.partyId),
      getProductName(t.productId),
      t.quantity,
      t.unit,
      t.totalAmount,
      t.paidAmount,
      t.dueAmount,
      getUserName(t.userId)
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Mohip_Audit_Report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">Cloud Audit Database</h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Master Transaction Ledger</p>
        </div>
        <button 
          onClick={exportToCSV}
          className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-black text-xs hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
        >
          <Download size={16} /> Export to Excel (CSV)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by client or product..." 
            className="w-full pl-12 pr-4 h-12 rounded-xl bg-white border-slate-200 focus:border-indigo-500 outline-none font-medium shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
          {(['ALL', 'DUE', 'PAID'] as const).map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${filterType === type ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
            >
              {type}
            </button>
          ))}
        </div>
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex items-center justify-between shadow-sm">
          <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Results:</span>
          <span className="text-lg font-black text-indigo-700">{filteredData.length}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date/Invoice</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Client</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Amount</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredData.map(t => (
                <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800">{new Date(t.date).toLocaleDateString()}</span>
                      <span className="text-[10px] font-medium text-slate-400">#{t.id}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-black text-slate-700 uppercase">{getPartyName(t.partyId)}</td>
                  <td className="px-6 py-4 text-sm font-bold text-indigo-600 uppercase">{getProductName(t.productId)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-slate-900">${t.totalAmount.toLocaleString()}</span>
                      {t.dueAmount > 0 && <span className="text-[10px] font-bold text-rose-500">Due: ${t.dueAmount.toLocaleString()}</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`inline-block px-2 py-1 rounded-md text-[8px] font-black uppercase ${t.dueAmount === 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {t.dueAmount === 0 ? 'Full Paid' : 'Credit'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                         {getUserName(t.userId).charAt(0)}
                       </div>
                       <span className="text-[10px] font-bold text-slate-500 uppercase">{getUserName(t.userId)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
