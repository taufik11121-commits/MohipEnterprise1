
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Beaker, 
  Users, 
  PlusCircle, 
  LogOut,
  Menu,
  X,
  CreditCard,
  UserCog,
  Cloud,
  Globe
} from 'lucide-react';

import { Product, Party, Transaction, CompanyProfile, User } from './types';
import { INITIAL_COMPANY } from './constants';
import { db, auth, syncCollection, saveDocument, createDocument } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

import Dashboard from './components/Dashboard';
import SalesEntry from './components/SalesEntry';
import PartyLedger from './components/PartyLedger';
import Login from './components/Login';
import ProductManagement from './components/ProductManagement';
import UserManagement from './components/UserManagement';
import Reports from './components/Reports';
import DeploymentGuide from './components/DeploymentGuide';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [company] = useState<CompanyProfile>(INITIAL_COMPANY);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);

  // Cloud Collections
  const [products, setProducts] = useState<Product[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // 1. Monitor Authentication State (Firebase Auth)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const isAdminEmail = firebaseUser.email === 'taufik11121@gmail.com' || firebaseUser.email === 'admin@mohip.com';
        
        const userObj: User = {
          id: firebaseUser.uid,
          username: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
          role: isAdminEmail ? 'ADMIN' : 'STAFF',
          email: firebaseUser.email || ''
        };
        setCurrentUser(userObj);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Setup Real-time Listeners (Firestore Sync)
  useEffect(() => {
    if (!currentUser) return;

    const unsubProducts = syncCollection('products', setProducts);
    const unsubUsers = syncCollection('users_list', setUsers);

    const partyFilters = currentUser.role === 'ADMIN' ? undefined : [{ field: 'ownerId', op: '==', value: currentUser.id }];
    const unsubParties = syncCollection('parties', setParties, partyFilters);

    const transFilters = currentUser.role === 'ADMIN' ? undefined : [{ field: 'userId', op: '==', value: currentUser.id }];
    const unsubTrans = syncCollection('transactions', setTransactions, transFilters);

    return () => {
      unsubProducts();
      unsubUsers();
      unsubParties();
      unsubTrans();
    };
  }, [currentUser]);

  const handleLogout = () => auth.signOut();

  const isAdmin = currentUser?.role === 'ADMIN';

  const addTransaction = async (t: Transaction, newStock: number) => {
    await createDocument('transactions', { ...t, timestamp: new Date() });
    await saveDocument('products', t.productId, { stockQuantity: newStock });
  };

  const addParty = async (p: Party) => {
    await createDocument('parties', { ...p, ownerId: currentUser?.id || 'unknown', timestamp: new Date() });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-white font-black uppercase tracking-widest text-xs">Connecting to Mohip Cloud Server...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onLogin={() => {}} />;
  }

  return (
    <HashRouter>
      <div className="min-h-screen bg-slate-100 flex overflow-hidden font-inter">
        {/* Sidebar */}
        <aside className={`${isSidebarOpen ? 'w-64' : 'w-0 lg:w-20'} bg-slate-950 transition-all duration-300 flex flex-col h-screen z-50 border-r border-slate-800`}>
          <div className="p-6 flex items-center justify-between border-b border-white/5">
            <div className={`flex items-center gap-3 ${!isSidebarOpen && 'lg:hidden'}`}>
              <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-black shadow-lg">M</div>
              <span className="font-bold text-slate-100 tracking-tighter">Enterprise OS</span>
            </div>
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-500 hover:text-white">
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto overflow-x-hidden scrollbar-hide">
            <p className={`text-[10px] font-black text-slate-600 uppercase px-3 py-2 ${!isSidebarOpen && 'lg:hidden'}`}>Operations</p>
            {isAdmin && <SidebarLink to="/" icon={<LayoutDashboard size={20} />} label="Dashboard" isOpen={isSidebarOpen} />}
            <SidebarLink to="/sales" icon={<PlusCircle size={20} />} label="Sales Entry" isOpen={isSidebarOpen} />
            <SidebarLink to="/ledger" icon={<Users size={20} />} label={isAdmin ? "Client Master" : "My Ledger"} isOpen={isSidebarOpen} />
            <SidebarLink to="/products" icon={<Beaker size={20} />} label="Inventory" isOpen={isSidebarOpen} />
            
            {isAdmin && (
              <>
                <p className={`text-[10px] font-black text-slate-600 uppercase px-3 py-2 pt-4 ${!isSidebarOpen && 'hidden lg:hidden'}`}>System</p>
                <SidebarLink to="/reports" icon={<CreditCard size={20} />} label="Full Audit" isOpen={isSidebarOpen} />
                <SidebarLink to="/users" icon={<UserCog size={20} />} label="User Access" isOpen={isSidebarOpen} />
                <SidebarLink to="/deploy" icon={<Globe size={20} />} label="Cloud Hosting" isOpen={isSidebarOpen} />
              </>
            )}
          </nav>

          <div className="p-4 border-t border-white/5">
            <button onClick={handleLogout} className={`w-full flex items-center gap-3 p-3 text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all ${!isSidebarOpen && 'lg:justify-center'}`}>
              <LogOut size={20} />
              {isSidebarOpen && <span className="font-bold">Logout Session</span>}
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
          <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200 px-8 py-4 flex justify-between items-center z-10">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 text-slate-500"><Menu size={20} /></button>
              <div>
                <h1 className="text-base font-black text-slate-800 tracking-tighter flex items-center gap-2">
                   {company.name} <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                </h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2">
                  <Cloud size={10} className="text-indigo-500" /> Secure Cloud Session: {currentUser.username}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 no-print">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">Cloud Status</p>
                <p className="text-sm font-black text-slate-700">Online & Encrypted</p>
              </div>
              <img src={`https://ui-avatars.com/api/?name=${currentUser.username}&background=0f172a&color=fff`} className="w-10 h-10 rounded-xl shadow-lg border border-white" />
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 lg:p-10 scrollbar-hide bg-slate-100/50">
            <div className="max-w-7xl mx-auto space-y-8 pb-20">
              <Routes>
                {isAdmin && <Route path="/" element={<Dashboard transactions={transactions} products={products} parties={parties} users={users} />} />}
                <Route path="/sales" element={<SalesEntry products={products} parties={parties} userId={currentUser.id} onSave={addTransaction} />} />
                <Route path="/ledger" element={<PartyLedger parties={parties} transactions={transactions} products={products} userRole={currentUser.role} onAddParty={addParty} users={users} />} />
                <Route path="/products" element={<ProductManagement products={products} onUpdate={(p) => p.forEach(item => saveDocument('products', item.id, item))} canEdit={isAdmin} />} />
                {isAdmin && <Route path="/reports" element={<Reports transactions={transactions} products={products} parties={parties} users={users} />} />}
                {isAdmin && <Route path="/users" element={<UserManagement users={users} onUpdate={(u) => u.forEach(item => saveDocument('users_list', item.id, item))} />} />}
                {isAdmin && <Route path="/deploy" element={<DeploymentGuide />} />}
                <Route path="*" element={<Navigate to={isAdmin ? "/" : "/sales"} replace />} />
              </Routes>
            </div>
          </div>
        </main>
      </div>
    </HashRouter>
  );
};

const SidebarLink: React.FC<{ to: string; icon: React.ReactNode; label: string; isOpen: boolean }> = ({ to, icon, label, isOpen }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link to={to} className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'} ${!isOpen && 'lg:justify-center'}`}>
      <div className={isActive ? 'text-white' : ''}>{icon}</div>
      {isOpen && <span className="text-sm font-bold tracking-tight">{label}</span>}
    </Link>
  );
};

export default App;
