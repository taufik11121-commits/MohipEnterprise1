
import React, { useState } from 'react';
import { Party, Transaction, Product, UserRole, User } from '../types';
import { Search, UserPlus, Filter, Download, Lock, Tag, X, MapPin, User as UserIcon, Users, Printer, Phone } from 'lucide-react';

interface Props {
  parties: Party[];
  transactions: Transaction[];
  products: Product[];
  userRole: UserRole;
  users: User[];
  onAddParty: (party: Party) => void;
}

const PartyLedger: React.FC<Props> = ({ parties, transactions, products, userRole, users, onAddParty }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPartyId, setSelectedPartyId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newParty, setNewParty] = useState({ name: '', address: '', mobile: '' });

  const isAdmin = userRole === 'ADMIN';

  const filteredParties = parties.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.mobile && p.mobile.includes(searchTerm))
  );

  const selectedPartyTransactions = transactions
    .filter(t => t.partyId === selectedPartyId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const currentParty = parties.find(p => p.id === selectedPartyId);
  const totalOutstanding = selectedPartyTransactions.reduce((acc, t) => acc + t.dueAmount, 0);

  const getProductName = (id: string) => products.find(p => p.id === id)?.name || 'Unknown';
  const getOwnerName = (id: string) => users.find(u => u.id === id)?.username || 'System';

  const handleAddParty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newParty.name) return;
    onAddParty({
      id: Math.random().toString(36).substr(2, 9),
      name: newParty.name,
      address: newParty.address,
      mobile: newParty.mobile,
      ownerId: '' 
    });
    setNewParty({ name: '', address: '', mobile: '' });
    setIsAddModalOpen(false);
  };

  const handlePrintLedger = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="no-print lg:col-span-1 space-y-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-bold text-slate-800">My Client Directory</h4>
            <button onClick={() => setIsAddModalOpen(true)} className="p-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all">
              <UserPlus size={18} />
            </button>
          </div>
          
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="Search name or phone..." className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 outline-none text-sm font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          
          <div className="max-h-[500px] overflow-y-auto space-y-3 pr-2 scrollbar-hide">
            {filteredParties.map(p => (
              <button key={p.id} onClick={() => setSelectedPartyId(p.id)} className={`w-full text-left p-4 rounded-2xl border transition-all ${selectedPartyId === p.id ? 'border-slate-900 bg-slate-900 text-white shadow-xl' : 'border-slate-100 hover:bg-slate-50'}`}>
                <div className="flex justify-between items-start mb-2">
                  <h4 className={`font-bold transition-colors ${selectedPartyId === p.id ? 'text-white' : 'text-slate-800'}`}>{p.name}</h4>
                  {isAdmin && <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${selectedPartyId === p.id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-500'}`}>By: {getOwnerName(p.ownerId)}</span>}
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-[10px] opacity-60"><MapPin size={10} /> <span className="truncate">{p.address}</span></div>
                  {p.mobile && <div className="flex items-center gap-1.5 text-[10px] opacity-60"><Phone size={10} /> <span>{p.mobile}</span></div>}
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${selectedPartyId === p.id ? 'bg-white/10 border-white/20' : 'bg-white border-slate-100'}`}>{transactions.filter(t => t.partyId === p.id).length} Orders</span>
                  <span className={`text-sm font-black ${selectedPartyId === p.id ? 'text-white' : 'text-rose-600'}`}>${transactions.filter(t => t.partyId === p.id).reduce((s, t) => s + t.dueAmount, 0).toLocaleString()}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
        {selectedPartyId ? (
          isAdmin ? (
            <div className="printable-area bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
              <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">{currentParty?.name}</h3>
                  <div className="flex gap-4 mt-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1"><MapPin size={10}/> {currentParty?.address}</p>
                    {currentParty?.mobile && <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest flex items-center gap-1"><Phone size={10}/> {currentParty?.mobile}</p>}
                  </div>
                </div>
                <div className="no-print flex gap-3">
                  <button onClick={handlePrintLedger} className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 shadow-lg transition-all">
                    <Printer size={16} /> Print Full Statement
                  </button>
                </div>
              </div>
              
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Item</th>
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Qty</th>
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Invoice</th>
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Remaining</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {selectedPartyTransactions.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-8 py-5 text-sm font-medium text-slate-500">{new Date(t.date).toLocaleDateString()}</td>
                        <td className="px-8 py-5"><span className="text-sm font-bold text-slate-800">{getProductName(t.productId)}</span></td>
                        <td className="px-8 py-5 text-sm text-slate-500 text-center font-bold">{t.quantity} <span className="text-[10px] uppercase">{t.unit}</span></td>
                        <td className="px-8 py-5 text-sm font-black text-slate-900 text-right">${t.totalAmount.toLocaleString()}</td>
                        <td className="px-8 py-5 text-right font-black text-rose-600">${t.dueAmount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-950 text-white">
                      <td colSpan={4} className="px-8 py-4 text-sm font-black text-right uppercase tracking-widest">Total Consolidated Balance:</td>
                      <td className="px-8 py-4 text-right text-lg font-black">${totalOutstanding.toLocaleString()}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white p-20 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center">
              <Lock className="text-slate-950 mb-6" size={64} />
              <h3 className="text-2xl font-black text-slate-800 tracking-tighter">Detailed Financials Restricted</h3>
              <p className="text-sm text-slate-500 mt-3 max-w-sm">Contact Admin to view full ledger statements.</p>
            </div>
          )
        ) : (
          <div className="no-print bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400">
            <UserIcon size={48} className="opacity-10 mb-4" />
            <p className="text-lg font-bold uppercase tracking-widest opacity-30">Selection Required</p>
          </div>
        )}
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="px-8 py-6 bg-slate-900 text-white flex justify-between items-center">
              <h4 className="text-lg font-black tracking-tight uppercase">New Client Portal</h4>
              <button onClick={() => setIsAddModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleAddParty} className="p-8 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Business Name</label>
                <input type="text" required className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-bold outline-none" placeholder="Company Ltd." value={newParty.name} onChange={(e) => setNewParty({ ...newParty, name: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Number (Optional)</label>
                <input type="tel" className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-bold outline-none" placeholder="017XXXXXXXX" value={newParty.mobile} onChange={(e) => setNewParty({ ...newParty, mobile: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Address</label>
                <textarea required className="w-full px-4 py-3 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-medium outline-none h-20" placeholder="Street, Area, City" value={newParty.address} onChange={(e) => setNewParty({ ...newParty, address: e.target.value })} />
              </div>
              <button type="submit" className="w-full py-4 mt-2 bg-slate-900 text-white font-black rounded-2xl shadow-xl transition-all active:scale-95">Register Business</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartyLedger;
