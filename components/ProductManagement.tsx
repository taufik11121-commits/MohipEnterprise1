
import React, { useState, useRef } from 'react';
import { Product, UnitType } from '../types';
import { Edit2, Plus, X, Image as ImageIcon, Beaker, Upload, Trash2 } from 'lucide-react';

interface Props {
  products: Product[];
  onUpdate: (products: Product[]) => void;
  canEdit: boolean;
}

const ProductManagement: React.FC<Props> = ({ products, onUpdate, canEdit }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: '',
    basePrice: 0,
    unit: UnitType.KG,
    packSize: '1 Drum 25 Kg',
    imageUrl: '',
    stockQuantity: 0
  });

  const handleOpenModal = (product?: Product) => {
    if (!canEdit) return;
    if (product) {
      setEditingProduct(product);
      setFormData(product);
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        category: '',
        basePrice: 0,
        unit: UnitType.KG,
        packSize: '1 Drum 25 Kg',
        imageUrl: '',
        stockQuantity: 0
      });
    }
    setIsModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      onUpdate(products.map(p => p.id === editingProduct.id ? { ...p, ...formData } as Product : p));
    } else {
      const newProduct: Product = {
        ...formData,
        id: Math.random().toString(36).substr(2, 9),
      } as Product;
      onUpdate([...products, newProduct]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to remove this product from the master database?")) {
      onUpdate(products.filter(p => p.id !== id));
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-8 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tighter">Product Inventory</h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Global Master Control</p>
        </div>
        {canEdit && (
          <button onClick={() => handleOpenModal()} className="w-full sm:w-auto bg-slate-900 text-white px-6 py-3 rounded-2xl text-sm font-black hover:bg-slate-800 shadow-xl shadow-slate-200 flex items-center justify-center gap-2">
            <Plus size={18} />
            New Chemical Entry
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Image</th>
              <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Chemical Name</th>
              <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Stock Level</th>
              <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Market Price</th>
              {canEdit && <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Admin Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map(p => (
              <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-6">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-sm" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-slate-300 border border-slate-200">
                      <Beaker size={24} />
                    </div>
                  )}
                </td>
                <td className="px-8 py-6">
                   <div className="flex flex-col">
                      <span className="text-sm font-black text-slate-800">{p.name}</span>
                      <span className="text-[10px] font-bold text-indigo-500 uppercase">{p.category}</span>
                   </div>
                </td>
                <td className="px-8 py-6 text-center">
                   <div className={`inline-flex flex-col px-3 py-1 rounded-lg border ${p.stockQuantity > 10 ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-rose-50 border-rose-100 text-rose-700'}`}>
                      <span className="text-sm font-black">{p.stockQuantity} {p.unit}</span>
                      <span className="text-[8px] font-bold uppercase">In Reserve</span>
                   </div>
                </td>
                <td className="px-8 py-6">
                   <span className="text-lg font-black text-slate-900 tracking-tighter">${p.basePrice.toLocaleString()}</span>
                </td>
                {canEdit && (
                  <td className="px-8 py-6">
                    <div className="flex gap-2">
                      <button onClick={() => handleOpenModal(p)} className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && canEdit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in duration-200">
            <div className="px-8 py-6 bg-slate-950 flex justify-between items-center text-white">
              <h4 className="text-lg font-black tracking-tight">{editingProduct ? 'Update Stock & Data' : 'New Chemical Entry'}</h4>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-rose-400">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl p-4 bg-slate-50 gap-4">
                {formData.imageUrl ? (
                  <div className="relative">
                    <img src={formData.imageUrl} className="w-32 h-32 rounded-xl object-cover shadow-md" />
                    <button type="button" onClick={() => setFormData(p => ({ ...p, imageUrl: '' }))} className="absolute -top-2 -right-2 p-1 bg-rose-600 text-white rounded-full shadow-lg">
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors">
                    <Upload size={32} />
                    <span className="text-xs font-bold uppercase tracking-widest">Upload Product Photo</span>
                  </button>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                <div className="w-full h-px bg-slate-200"></div>
                <input 
                  type="url" 
                  className="w-full h-10 px-4 rounded-xl bg-white border border-slate-200 text-xs font-medium outline-none focus:border-indigo-500"
                  placeholder="Or paste Image URL..."
                  value={formData.imageUrl}
                  onChange={(e) => setFormData(p => ({ ...p, imageUrl: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2 space-y-1">
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">Chemical Name</label>
                  <input type="text" required className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-bold outline-none" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">Market Rate ($)</label>
                  <input type="number" required className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-bold outline-none" value={formData.basePrice} onChange={(e) => setFormData({ ...formData, basePrice: Number(e.target.value) })} />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">System Unit</label>
                  <select className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-bold outline-none" value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value as UnitType })}>
                    {Object.values(UnitType).map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">Current Inventory Count</label>
                  <input type="number" required className="w-full h-12 px-4 rounded-xl bg-emerald-50 border-emerald-100 text-emerald-700 focus:border-emerald-500 font-bold outline-none" value={formData.stockQuantity} onChange={(e) => setFormData({ ...formData, stockQuantity: Number(e.target.value) })} />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">Pack Spec</label>
                  <input type="text" className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 font-bold outline-none" value={formData.packSize} onChange={(e) => setFormData({ ...formData, packSize: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 shadow-xl transition-all">
                {editingProduct ? 'Apply Stock Update' : 'Initialize Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;
