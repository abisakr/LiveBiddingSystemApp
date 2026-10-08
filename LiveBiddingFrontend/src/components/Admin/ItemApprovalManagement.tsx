import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, CheckCircle, XCircle, Clock, Package, Eye, X, Tag } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const API_BASE_URL = 'https://localhost:7095';

type AuctionStatus = 0 | 1 | 2; 

export default function ItemApprovalManagement() {
  const { token } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<AuctionStatus>(0);
  
  // NEW: State for the modal
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const fetchItems = useCallback(async (status: AuctionStatus) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/SellerAuction/getAllAuctionItems?status=${status}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        setItems(data.data || []);
      } else {
        setItems([]);
      }
    } catch (error) {
      toast.error("Failed to load auction items.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchItems(activeTab);
  }, [activeTab, fetchItems]);

  const handleApproval = async (itemId: number, newStatus: AuctionStatus) => {
    if (!itemId) {
      toast.error("Error: Item ID is missing from the database response!");
      return;
    }

    try {
      const toastId = toast.loading("Updating status...");
      
      const response = await fetch(`${API_BASE_URL}/api/AdminAccount/itemApproval/${itemId}?status=${newStatus}`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': '*/*',
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        toast.update(toastId, { render: "Item status updated!", type: "success", isLoading: false, autoClose: 2000 });
        
        // NEW: Close the modal if it's open, then refresh the list
        setSelectedItem(null);
        fetchItems(activeTab); 
      } else {
        const errorText = await response.text();
        toast.update(toastId, { render: `Failed: ${errorText || 'Server error'}`, type: "error", isLoading: false, autoClose: 3000 });
      }
    } catch (error) {
      toast.error("Network error while updating item.");
    }
  };

  return (
    <div className="animate-fadeIn relative">
      {/* Header and Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex bg-white rounded-2xl p-1.5 shadow-sm border border-slate-100">
          {[
            { id: 0, label: 'Pending Review', icon: Clock },
            { id: 1, label: 'Approved', icon: CheckCircle },
            { id: 2, label: 'Rejected', icon: XCircle }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AuctionStatus)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                activeTab === tab.id 
                ? 'bg-purple-600 text-white shadow-md' 
                : 'text-slate-400 hover:bg-slate-50'
              }`}
            >
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading & Empty States */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-purple-600">
          <Loader2 className="animate-spin mb-4" size={32} />
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading Inventory...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-[2rem] p-20 text-center">
          <Package size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-black text-slate-700 uppercase">No Items Found</h3>
          <p className="text-sm text-slate-400 mt-2 font-medium">There are currently no items in this queue.</p>
        </div>
      ) : (
        /* Items Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, index) => (
            <div key={index} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden hover:shadow-lg transition-all group flex flex-col">
              
              {/* Image Area - Clickable to open Modal */}
              <div 
                className="h-48 bg-slate-100 relative overflow-hidden cursor-pointer"
                onClick={() => setSelectedItem(item)}
              >
                {item.photo ? (
                  <img src={API_BASE_URL + item.photo} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300"><Eye size={40} /></div>
                )}
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                   <span className="bg-white/90 text-slate-900 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-xl">
                     <Eye size={16} /> View Details
                   </span>
                </div>
              </div>

              {/* Card Details */}
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-lg font-black text-slate-900 mb-2 truncate" title={item.name}>{item.name}</h3>
                <p className="text-sm text-slate-500 line-clamp-2 mb-6 flex-1">{item.description}</p>
                
                {/* Quick Actions (Only on Pending tab) */}
                {activeTab === 0 && (
                  <div className="flex gap-3 mt-auto">
                    <button 
                      onClick={() => handleApproval(item.auctionId, 1)}
                      className="flex-1 bg-emerald-50 hover:bg-emerald-500 text-emerald-600 hover:text-white py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex justify-center items-center gap-2 border border-emerald-100 hover:border-emerald-500"
                    >
                      <CheckCircle size={16} /> Approve
                    </button>
                    <button 
                      onClick={() => handleApproval(item.auctionId, 2)}
                      className="flex-1 bg-red-50 hover:bg-red-500 text-red-600 hover:text-white py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex justify-center items-center gap-2 border border-red-100 hover:border-red-500"
                    >
                      <XCircle size={16} /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* NEW: ITEM DETAIL MODAL */}
      {selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-zoomIn flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                <Package className="text-purple-600" size={24} /> Item Details
              </h3>
              <button 
                onClick={() => setSelectedItem(null)} 
                className="p-2 hover:bg-slate-200 rounded-full text-slate-400 transition-colors"
              >
                <X size={24}/>
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1">
              <div className="flex flex-col md:flex-row gap-8">
                {/* Left: Big Image */}
                <div className="w-full md:w-1/2">
                  <div className="bg-slate-100 rounded-[2rem] overflow-hidden aspect-square border border-slate-100 flex items-center justify-center">
                    {selectedItem.photo ? (
                      <img src={API_BASE_URL + selectedItem.photo} alt={selectedItem.name} className="w-full h-full object-cover" />
                    ) : (
                      <Eye size={64} className="text-slate-300" />
                    )}
                  </div>
                </div>

                {/* Right: Text Details */}
                <div className="w-full md:w-1/2 flex flex-col">
                  <div className="mb-6">
                    <span className={`inline-block px-3 py-1 mb-3 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                      selectedItem.status === 'Pending' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                      selectedItem.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                      'bg-red-50 text-red-600 border-red-200'
                    }`}>
                      {selectedItem.status} Status
                    </span>
                    <h2 className="text-3xl font-black text-slate-900 leading-tight mb-2">{selectedItem.name}</h2>
                    <p className="text-slate-400 text-xs font-bold flex items-center gap-1 uppercase tracking-widest">
                      <Tag size={12} /> Category : {selectedItem.categoryName}
                    </p>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex-1">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Full Description</h4>
                    <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                      {selectedItem.description || "No description provided."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer (Actions) */}
            {activeTab === 0 && (
              <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-4">
                <button 
                  onClick={() => handleApproval(selectedItem.auctionId, 1)}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.1em] transition-all flex justify-center items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95"
                >
                  <CheckCircle size={20} /> Approve Item
                </button>
                <button 
                  onClick={() => handleApproval(selectedItem.auctionId, 2)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.1em] transition-all flex justify-center items-center gap-2 shadow-lg shadow-red-500/20 active:scale-95"
                >
                  <XCircle size={20} /> Reject Item
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}