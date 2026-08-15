import React, { useState } from 'react';
import { 
  Stethoscope, Plus, Pencil, Trash2, X, Check, 
  Save, Loader2, Search, AlertCircle 
} from 'lucide-react';
import { 
  addSpecialization, 
  updateSpecialization, 
  deleteSpecialization 
} from '../../services/authService';
import type { Specialization } from '../../types/auth';
import { toast } from 'react-toastify';

interface Props {
  specializations: Specialization[];
  token: string | null;
  onRefresh: () => void;
}

export default function SpecializationManagement({ specializations, token, onRefresh }: Props) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleAdd = async () => {
    if (!token || !newName.trim()) return;
    setIsProcessing(true);
    try {
      await addSpecialization(newName.trim(), token);
      toast.success("Specialization added successfully");
      setNewName('');
      onRefresh();
    } catch (err) {
      toast.error("Failed to add specialization");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveEdit = async (id: number) => {
    if (!token || !editingName.trim()) return;
    setIsProcessing(true);
    try {
      await updateSpecialization(id, editingName.trim(), token);
      toast.success("Specialization updated successfully");
      setEditingId(null);
      onRefresh();
    } catch (err) {
      toast.error("Failed to update");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!token || !confirm("Are you sure? Doctors linked to this specialization might be affected.")) return;
    setIsProcessing(true);
    try {
      await deleteSpecialization(id, token);
      toast.success("Specialization deleted successfully");

      onRefresh();
    } catch (err) {
      toast.error("Failed to delete");
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredSpecs = specializations.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* HEADER SECTION */}
      <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight flex items-center gap-3">
              <Stethoscope className="text-purple-600" /> Medical Specializations
            </h2>
            <p className="text-gray-500 text-sm font-medium mt-1">Configure the clinical categories available for doctors</p>
          </div>

          <div className="flex w-full lg:w-auto gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-100">
            <input 
              type="text" 
              placeholder="Heart Surgeon, etc..." 
              className="bg-white px-4 py-2 rounded-xl outline-none text-sm font-bold w-full lg:w-64 shadow-inner"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button 
              onClick={handleAdd}
              disabled={isProcessing || !newName.trim()}
              className="bg-purple-600 text-white px-6 py-2 rounded-xl font-black text-xs uppercase hover:bg-purple-700 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="animate-spin" size={16}/> : <Plus size={16}/>}
              Add New
            </button>
          </div>
        </div>
      </div>

      {/* SEARCH & STATS */}
      <div className="flex items-center justify-between px-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="Filter list..." 
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-full text-xs font-bold outline-none focus:ring-2 ring-purple-100"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total: {specializations.length} Entries</span>
      </div>

      {/* LIST GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSpecs.map((spec) => (
          <div 
            key={spec.specializationId} 
            className={`group p-5 rounded-[2rem] border transition-all duration-300 flex items-center justify-between ${
              editingId === spec.specializationId 
              ? 'bg-white border-purple-400 shadow-xl ring-4 ring-purple-50' 
              : 'bg-white border-gray-100 hover:border-purple-200 hover:shadow-md'
            }`}
          >
            {editingId === spec.specializationId ? (
              <div className="flex items-center gap-2 w-full">
                <input 
                  autoFocus
                  className="flex-1 bg-gray-50 p-2 rounded-xl border-none text-sm font-bold text-gray-700 outline-none"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                />
                <button onClick={() => handleSaveEdit(spec.specializationId)} className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"><Check size={16}/></button>
                <button onClick={() => setEditingId(null)} className="p-2 bg-gray-100 text-gray-400 rounded-lg hover:bg-gray-200"><X size={16}/></button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                    <Stethoscope size={18} />
                  </div>
                  <span className="font-bold text-gray-800 tracking-tight">{spec.name}</span>
                </div>
                
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => { setEditingId(spec.specializationId); setEditingName(spec.name); }}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                  >
                    <Pencil size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(spec.specializationId)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {filteredSpecs.length === 0 && (
        <div className="text-center py-20 bg-white rounded-[2rem] border border-dashed border-gray-200">
           <AlertCircle className="mx-auto text-gray-200 mb-2" size={32} />
           <p className="text-gray-400 font-bold uppercase text-xs">No matching specializations found</p>
        </div>
      )}
    </div>
  );
}