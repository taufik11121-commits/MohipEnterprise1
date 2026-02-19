
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Product, Party, UnitType, Transaction } from '../types';
import { Save, Eraser, ShoppingCart, Beaker, Calculator, Info, Printer, CheckCircle } from 'lucide-react';

interface Props {
  products: Product[];
  parties: Party[];
  userId: string;
  onSave: (transaction: Transaction, newStock: number) => void;
}

const SalesEntry: React.FC<Props> = ({ products, parties, userId, onSave }) => {
  const [selectedPartyId, setSelectedPartyId] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState<number>(0);
  const [selectedUnit, setSelectedUnit] = useState<UnitType>(UnitType.KG);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [isSample, setIsSample] = useState(false);
  const [lastSavedInvoice, setLastSavedInvoice] = useState<Transaction | null>(null);

  const printRef = useRef<HTMLDivElement>(null);

  const inStockProducts = useMemo(() => products.filter(p => p.stockQuantity > 0), [products]);
  const selectedProduct = useMemo(() => products.find(p => p.id === selectedProductId), [selectedProductId, products]);

  useEffect(() => {
    if (selectedProduct) {
      setUnitPrice(selectedProduct.basePrice);
      setSelectedUnit(selectedProduct.unit);
    }
  }, [selectedProduct]);

  const totalAmount = useMemo(() => {
    if (isSample && unitPrice === 0) return 0;
    
    let effectiveQuantity = quantity;
    const baseUnit = selectedProduct?.unit;

    if (selectedUnit === UnitType.GRAM && baseUnit === UnitType.KG) {
      effectiveQuantity = quantity / 1000;
    } else if (selectedUnit === UnitType.ML && baseUnit === UnitType.LITER) {
      effectiveQuantity = quantity / 1000;
    }

    return effectiveQuantity * unitPrice;
  }, [isSample, unitPrice, quantity, selectedUnit, selectedProduct]);

  const dueAmount = totalAmount - paidAmount;

  const handleSave = () => {
    if (!selectedPartyId || !selectedProductId || quantity <= 0) {
      alert("Error: Incomplete Sales Data.");
      return;
    }

    let stockReduction = quantity;
    if (selectedUnit === UnitType.GRAM && selectedProduct?.unit === UnitType.KG) {
      stockReduction = quantity / 1000;
    } else if (selectedUnit === UnitType.ML && selectedProduct?.unit === UnitType.LITER) {
      stockReduction = quantity / 1000;
    }

    if (selectedProduct && stockReduction > selectedProduct.stockQuantity) {
      alert(`Insufficient Stock! Available: ${selectedProduct.stockQuantity} ${selectedProduct.unit}`);
      return;
    }

    const newTransaction: Transaction = {
      id: `INV-${Date.now()}`,
      partyId: selectedPartyId,
      productId: selectedProductId,
      userId: userId,
      date: new Date().toISOString(),
      quantity,
      unit: selectedUnit,
      totalAmount,
      paidAmount,
      dueAmount,
      isSample
    };

    const updatedStock = selectedProduct ? selectedProduct.stockQuantity - stockReduction : 0;
    onSave(newTransaction, updatedStock);
    setLastSavedInvoice(newTransaction);
    handleClear();
  };

  const handleClear = () => {
    setSelectedPartyId('');
    setSelectedProductId('');
    setQuantity(0);
    setPaidAmount(0);
    setIsSample(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const currentPartyName = parties.find(p => p.id === (lastSavedInvoice?.partyId || selectedPartyId))?.name || 'Walk-in Client';

  return (
    <div className="space-y-6">
      <div className="no-print bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className={`px-6 py-5 flex items-center justify-between ${isSample ? 'bg-amber-600 shadow-lg' : 'bg-slate-900'}`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg text-white">
              <ShoppingCart size={20} />
            </div>
            <h3 className="text-white font-bold tracking-tight">Sales Entry Point</h3>
          </div>
          <label className="flex items-center gap-2 cursor-pointer bg-white/10 px-4 py-1.5 rounded-full hover:bg-white/20 transition-all border border-white/20">
            <input type="checkbox" className="w-4 h-4 rounded-md text-indigo-600 border-none focus:ring-0" checked={isSample} onChange={(e) => setIsSample(e.target.checked)} />
            <span className="text-white text-xs font-black uppercase tracking-widest">Promotion/Sample</span>
          </label>
        </div>
        
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Client Name</label>
              <select className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-medium outline-none" value={selectedPartyId} onChange={(e) => setSelectedPartyId(e.target.value)}>
                <option value="">-- Choose Client --</option>
                {parties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Product Selection</label>
              <select className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-medium outline-none" value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}>
                <option value="">-- Select Chemical --</option>
                {inStockProducts.map(p => <option key={p.id} value={p.id}>{p.name} | Rate: {p.basePrice.toLocaleString()}/{p.unit}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Quantity</label>
                <input type="number" step="any" className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-bold outline-none" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Unit</label>
                <select className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-bold outline-none" value={selectedUnit} onChange={(e) => setSelectedUnit(e.target.value as UnitType)}>
                  {Object.values(UnitType).map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 space-y-6">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Fixed Rate per {selectedProduct?.unit || 'Unit'}</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                <input type="number" step="any" className="w-full pl-10 pr-4 h-12 rounded-xl border-slate-200 focus:border-indigo-500 font-black text-slate-900 text-lg outline-none" value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} />
              </div>
            </div>
            
            <div className="pt-4 border-t border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Invoice Value</p>
              <p className="text-3xl font-black text-slate-900 tracking-tighter">${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>

            <div className="space-y-1 pt-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Paid In-Hand</label>
              <input type="number" step="any" className="w-full h-12 px-4 rounded-xl border-slate-200 focus:border-emerald-500 text-emerald-600 font-black text-lg outline-none" value={paidAmount} onChange={(e) => setPaidAmount(Number(e.target.value))} />
            </div>

            <div className="flex justify-between items-center pt-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Calculated Due</span>
              <span className={`font-black text-2xl tracking-tighter ${dueAmount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                ${dueAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-8 py-6 flex flex-col sm:flex-row justify-end gap-4 border-t border-slate-200">
          <button onClick={handleClear} className="flex items-center justify-center gap-2 px-6 py-3 text-slate-600 hover:bg-slate-200 rounded-xl font-bold transition-all">
            <Eraser size={18} /> Reset
          </button>
          <button onClick={handleSave} className="flex items-center justify-center gap-2 px-10 py-3 text-white bg-slate-900 font-black rounded-xl shadow-lg hover:bg-slate-800 transition-all active:scale-95">
            <Save size={18} /> Save & Generate Invoice
          </button>
        </div>
      </div>

      {lastSavedInvoice && (
        <div className="no-print bg-emerald-50 border-2 border-emerald-200 p-6 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg">
              <CheckCircle size={28} />
            </div>
            <div>
              <p className="text-sm font-black text-emerald-800 uppercase">Transaction Recorded!</p>
              <p className="text-xs text-emerald-600 font-medium">Invoice #{lastSavedInvoice.id} is ready for printing.</p>
            </div>
          </div>
          <button onClick={handlePrint} className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-emerald-500 text-emerald-600 rounded-xl font-black text-sm hover:bg-emerald-500 hover:text-white transition-all">
            <Printer size={18} /> Print Last Invoice
          </button>
        </div>
      )}

      {/* Hidden Print-Only Invoice Component */}
      <div className="print-only printable-area bg-white p-10 font-mono">
        <div className="border-b-4 border-slate-950 pb-6 mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter">MOHIP ENTERPRISE</h1>
            <p className="text-xs mt-2 font-bold text-slate-600">Chemical Importers & Traders</p>
            <p className="text-xs leading-tight mt-1 max-w-xs">DAG- 2556, Hatimbag, Dakshin Khan, Dhaka-1230, Bangladesh</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-black uppercase">SALES INVOICE</h2>
            <p className="text-sm font-bold mt-1">ID: {lastSavedInvoice?.id || '---'}</p>
            <p className="text-sm font-bold">DATE: {lastSavedInvoice ? new Date(lastSavedInvoice.date).toLocaleDateString() : '---'}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 mb-10">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">BILL TO:</p>
            <p className="text-lg font-black uppercase border-b border-slate-200 pb-1">{currentPartyName}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">STATUS:</p>
            <p className="text-lg font-black uppercase text-slate-900 border-b border-slate-200 pb-1">
              {(lastSavedInvoice?.dueAmount || 0) > 0 ? 'PARTIAL PAYMENT' : 'FULLY PAID'}
            </p>
          </div>
        </div>

        <table className="w-full mb-10">
          <thead className="border-y-2 border-slate-950">
            <tr className="text-left text-xs font-black uppercase">
              <th className="py-3">DESCRIPTION</th>
              <th className="py-3 text-center">QTY</th>
              <th className="py-3 text-right">RATE</th>
              <th className="py-3 text-right">TOTAL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr className="text-sm">
              <td className="py-5 font-bold uppercase">{selectedProduct?.name || 'Chemical Product'}</td>
              <td className="py-5 text-center">{lastSavedInvoice?.quantity || quantity} {lastSavedInvoice?.unit || selectedUnit}</td>
              <td className="py-5 text-right font-bold">${unitPrice.toLocaleString()}</td>
              <td className="py-5 text-right font-black">${(lastSavedInvoice?.totalAmount || totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
            </tr>
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between text-sm font-bold">
              <span>SUB TOTAL:</span>
              <span>${(lastSavedInvoice?.totalAmount || totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-sm font-bold border-b border-slate-200 pb-2">
              <span>PAID:</span>
              <span>${(lastSavedInvoice?.paidAmount || paidAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-lg font-black pt-2">
              <span>BALANCE:</span>
              <span className="text-rose-600">${(lastSavedInvoice?.dueAmount || dueAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        <div className="mt-20 flex justify-between">
          <div className="w-48 border-t border-slate-950 text-center pt-2">
            <p className="text-[10px] font-black uppercase">Customer Signature</p>
          </div>
          <div className="w-48 border-t border-slate-950 text-center pt-2">
            <p className="text-[10px] font-black uppercase">Authorized Seal</p>
          </div>
        </div>

        <div className="mt-20 text-center border-t border-slate-100 pt-6">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Electronic Generated Invoice - System Ref: {Date.now()}</p>
        </div>
      </div>
    </div>
  );
};

export default SalesEntry;
