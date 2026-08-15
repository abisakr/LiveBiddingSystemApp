import React, { useEffect, useState, useCallback } from 'react';
import { 
  Plus, Edit2, Trash2, X, Image as ImageIcon, 
  Loader2, Tag, Check, ChevronDown, AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

// --- Interfaces ---
interface Category {
  id: number;
  categoryName: string;
}

interface AuctionItem {
  auctionId: number;     
  name: string;          
  description: string;   
  photo: string | null;
  status: string;
  auctionItemCategoryId: number;
}

const API_BASE_URL = 'https://localhost:7095';

export default function SellerAuctionManager() {
  const { token } = useAuth();
  
  // List States
  const [items, setItems] = useState<AuctionItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal & Form States
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  
  // Category Logic States
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCategorySaving, setIsCategorySaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    categoryId: 0
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // --- API Calls ---

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/SellerAuction/getAllAuctionCategories`, {
        headers: { 'Authorization': `Bearer ${token}`, 'accept': '*/*' }
      });
      const result = await response.json();
      if (result.success || result.Success) {
        const data = result.data || result.Data || [];
        setCategories(data);
        return data;
      }
    } catch (error) {
      console.error("Failed to load categories");
    }
    return [];
  }, [token]);

  const fetchMyItems = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/SellerAuction/getmyAuctionItems`, {
        headers: { 'Authorization': `Bearer ${token}`, 'accept': '*/*' }
      });
      const result = await response.json();
      const dataArray = result.data || result.Data || [];
      setItems(dataArray);
    } catch (error) {
      toast.error("Failed to load items.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchMyItems();
    fetchCategories();
  }, [fetchMyItems, fetchCategories]);

  // --- Logic Handlers ---

  const handleSaveNewCategory = async () => {
    if (!newCategoryName.trim()) return toast.warning("Enter a category name");
    
    setIsCategorySaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/SellerAuction/createItemCategory`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`, 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ categoryName: newCategoryName })
      });
      const result = await response.json();

      if (result.success || result.Success) {
        toast.success("Category Created!");
        const updatedCats = await fetchCategories();
        
        // Automatically select the newly created category
        const found = updatedCats.find((c: Category) => 
          c.categoryName.toLowerCase() === newCategoryName.toLowerCase()
        );
        if (found) setFormData(prev => ({ ...prev, categoryId: found.id }));
        
        setIsAddingNewCategory(false);
        setNewCategoryName('');
      } else {
        toast.error(result.message || "Failed to create category");
      }
    } catch (err) {
      toast.error("Error connecting to server");
    } finally {
      setIsCategorySaving(false);
    }
  };

  const handleSubmitItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.categoryId === 0) return toast.error("Please select a category");
    
    setSubmitting(true);
    try {
      const multipartData = new FormData();
      multipartData.append('Id', isEditing ? currentId.toString() : "0"); 
      multipartData.append('Name', formData.name);
      multipartData.append('Description', formData.description);
      if (imageFile) multipartData.append('Photo', imageFile);

      const response = await fetch(`${API_BASE_URL}/api/SellerAuction/createAuctionItem?categoryId=${formData.categoryId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'accept': '*/*' },
        body: multipartData
      });

      const result = await response.json();
      if (response.ok && (result.success || result.Success)) {
        toast.success(isEditing ? "Updated successfully" : "Created successfully");
        closeModal();
        fetchMyItems();
      } else {
        toast.error(result.message || "Operation failed");
      }
    } catch (error) {
      toast.error("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/SellerAuction/deleteAuctionItem?itemId=${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success || result.Success) {
        toast.success("Deleted");
        fetchMyItems();
      }
    } catch (err) { toast.error("Delete failed"); }
  };

  // --- Helper Functions ---

  const getImageUrl = (path: string | null) => {
    if (!path) return null;
    return path.startsWith('http') ? path : `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', categoryId: categories[0]?.id || 0 });
    setImageFile(null);
    setImagePreview(null);
    setCurrentId(0);
    setIsEditing(false);
    setIsAddingNewCategory(false);
  };

  const openEditModal = (item: AuctionItem) => {
    setIsEditing(true);
    setCurrentId(item.auctionId);
    setFormData({
      name: item.name,
      description: item.description,
      categoryId: item.auctionItemCategoryId
    });
    setImagePreview(getImageUrl(item.photo));
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50 gap-4">
        <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase leading-none">My Collection</h2>
            <p className="text-slate-400 font-bold text-xs mt-2 uppercase tracking-widest">Manage your auction listings</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="bg-indigo-600 text-white px-10 py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 transition-all active:scale-95">
          <Plus size={18} className="inline mr-2 -mt-1" /> Add New Item
        </button>
      </div>

      {/* List Grid */}
      <div className="grid gap-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[3rem] border border-slate-100">
            <Loader2 className="animate-spin text-indigo-600 mb-4" size={48} />
            <span className="font-black text-slate-400 uppercase tracking-widest text-xs">Loading Items...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 text-slate-400">
            <AlertCircle size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-black uppercase tracking-widest text-sm">No items found in your inventory</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.auctionId} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 group hover:shadow-xl hover:shadow-slate-200/40 transition-all">
              <div className="w-32 h-32 bg-slate-50 rounded-[2rem] overflow-hidden flex-shrink-0 relative border border-slate-100">
                {item.photo ? (
                  <img src={getImageUrl(item.photo)!} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-200"><ImageIcon size={40} /></div>
                )}
              </div>

              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row items-center gap-3 mb-2">
                   <h3 className="text-2xl font-black text-slate-900 italic tracking-tight">{item.name}</h3>
                   <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase border ${
                     item.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                     item.status === 'Rejected' ? 'bg-red-50 text-red-600 border-red-100' :
                     'bg-amber-50 text-amber-600 border-amber-100'
                   }`}>
                      {item.status}
                   </span>
                </div>
                <p className="text-slate-500 text-sm line-clamp-2 font-medium">{item.description}</p>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => openEditModal(item)}
                  disabled={item.status !== 'Pending'}
                  className="p-5 bg-slate-50 text-slate-400 rounded-3xl hover:bg-indigo-600 hover:text-white transition-all disabled:opacity-20"
                >
                  <Edit2 size={20} />
                </button>
                <button 
                  onClick={() => handleDelete(item.auctionId)}
                  className="p-5 bg-slate-50 text-slate-400 rounded-3xl hover:bg-red-500 hover:text-white transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
            <div className="bg-white w-full max-w-3xl rounded-[3.5rem] shadow-2xl overflow-hidden border border-white">
                <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">
                            {isEditing ? 'Modify Listing' : 'Create New Listing'}
                        </h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Auction Details</p>
                    </div>
                    <button onClick={closeModal} className="p-3 text-slate-400 hover:bg-white hover:text-red-500 rounded-2xl transition-all shadow-sm">
                        <X size={24}/>
                    </button>
                </div>

                <form onSubmit={handleSubmitItem} className="p-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">Item Name</label>
                                <input className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] outline-none font-bold focus:border-indigo-500 focus:bg-white transition-all" placeholder="e.g. Vintage Rolex 1950" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                            </div>
                            
                            {/* CATEGORY SECTION */}
                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">Category</label>
                                {!isAddingNewCategory ? (
                                    <div className="relative">
                                        <select 
                                            className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] outline-none font-bold focus:border-indigo-500 focus:bg-white transition-all appearance-none cursor-pointer pr-12"
                                            value={formData.categoryId}
                                            onChange={(e) => {
                                                if (e.target.value === "ADD_NEW") setIsAddingNewCategory(true);
                                                else setFormData({...formData, categoryId: parseInt(e.target.value)});
                                            }}
                                        >
                                            <option value={0} disabled>Select a category...</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
                                            ))}
                                            <option value="ADD_NEW" className="text-indigo-600 font-black">+ Create New Category</option>
                                        </select>
                                        <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={20} />
                                    </div>
                                ) : (
                                    <div className="flex gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
                                        <div className="relative flex-1">
                                            <input 
                                                autoFocus
                                                className="w-full p-5 bg-indigo-50 border-2 border-indigo-200 rounded-[1.5rem] outline-none font-bold pr-14 text-indigo-900"
                                                placeholder="New category name..."
                                                value={newCategoryName}
                                                onChange={e => setNewCategoryName(e.target.value)}
                                            />
                                            <button 
                                                type="button"
                                                onClick={handleSaveNewCategory}
                                                disabled={isCategorySaving}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-md"
                                            >
                                                {isCategorySaving ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                                            </button>
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={() => setIsAddingNewCategory(false)}
                                            className="p-5 bg-slate-100 text-slate-400 rounded-[1.5rem] hover:bg-red-50 hover:text-red-500 transition-all"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">Description</label>
                                <textarea className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] outline-none font-bold h-32 resize-none focus:border-indigo-500 focus:bg-white transition-all" placeholder="Provide details about the item..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
                            </div>
                        </div>

                        <div className="flex flex-col space-y-6">
                            <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">Item Image</label>
                            <div className="flex-1 flex flex-col items-center justify-center border-4 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/30 p-8 space-y-4 group/img relative overflow-hidden">
                                <div className="w-full aspect-square bg-white rounded-[2.5rem] shadow-inner flex items-center justify-center overflow-hidden border border-slate-100 relative z-10">
                                    {imagePreview ? (
                                        <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
                                    ) : (
                                        <div className="text-center">
                                            <ImageIcon size={64} className="text-slate-100 mx-auto mb-2" />
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No Image selected</p>
                                        </div>
                                    )}
                                </div>
                                <label className="w-full relative z-10">
                                    <div className="bg-white border-2 border-slate-100 text-slate-900 p-4 rounded-2xl text-[10px] font-black uppercase text-center cursor-pointer hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm">
                                        Choose File
                                    </div>
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                </label>
                                <div className="absolute inset-0 bg-indigo-600 opacity-0 group-hover/img:opacity-[0.02] transition-opacity pointer-events-none"></div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col items-center gap-4">
                        <button 
                            type="submit" 
                            disabled={submitting || isAddingNewCategory} 
                            className="w-full bg-indigo-600 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-1 transition-all disabled:bg-slate-200 disabled:shadow-none disabled:translate-y-0 flex justify-center items-center"
                        >
                            {submitting ? <Loader2 className="animate-spin" /> : 'Confirm Listing'}
                        </button>
                        {isAddingNewCategory && (
                            <p className="flex items-center gap-2 text-amber-500 font-black text-[10px] uppercase tracking-widest animate-pulse">
                                <AlertCircle size={14} /> Please save your new category first
                            </p>
                        )}
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}