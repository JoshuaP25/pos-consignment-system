import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, MapPin, Phone, Store } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { getResellers, addReseller, updateReseller, deleteReseller, getResellerBalance } from '../store';
import { Reseller } from '../types';

export default function Resellers() {
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingReseller, setEditingReseller] = useState<Reseller | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');
  const [formData, setFormData] = useState({
    name: '',
    type: 'sari-sari' as Reseller['type'],
    address: '',
    contact: '',
    pricePerBottle: 35,
  });

  useEffect(() => {
    loadResellers();
  }, []);

  function loadResellers() {
    setResellers(getResellers());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Check for duplicate name
    const existingResellers = getResellers();
    const duplicate = existingResellers.find(
      r => r.name.toLowerCase().trim() === formData.name.toLowerCase().trim() && 
           (!editingReseller || r.id !== editingReseller.id)
    );
    
    if (duplicate) {
      alert(`⚠️ A reseller named "${formData.name}" already exists! Please use a different name or edit the existing one.`);
      return;
    }
    
    if (editingReseller) {
      updateReseller({
        ...editingReseller,
        ...formData,
      });
    } else {
      addReseller({
        id: uuidv4(),
        ...formData,
        dateAdded: new Date().toISOString(),
        isActive: true,
      });
    }
    
    resetForm();
    loadResellers();
  }

  function handleEdit(reseller: Reseller) {
    setEditingReseller(reseller);
    setFormData({
      name: reseller.name,
      type: reseller.type,
      address: reseller.address,
      contact: reseller.contact,
      pricePerBottle: reseller.pricePerBottle,
    });
    setShowForm(true);
  }

  function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this reseller?')) {
      deleteReseller(id);
      loadResellers();
    }
  }

  function handleToggleActive(reseller: Reseller) {
    updateReseller({ ...reseller, isActive: !reseller.isActive });
    loadResellers();
  }

  function resetForm() {
    setShowForm(false);
    setEditingReseller(null);
    setFormData({
      name: '',
      type: 'sari-sari',
      address: '',
      contact: '',
      pricePerBottle: 35,
    });
  }

  const filteredResellers = resellers.filter(r => {
    if (filter === 'active') return r.isActive;
    if (filter === 'inactive') return !r.isActive;
    return true;
  });

  const typeColors: Record<string, string> = {
    'grocery': 'bg-blue-100 text-blue-700',
    'pasalubong': 'bg-purple-100 text-purple-700',
    'sari-sari': 'bg-green-100 text-green-700',
    'other': 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex gap-2">
          {(['active', 'inactive', 'all'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filter === f 
                  ? 'bg-amber-700 text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Reseller
        </button>
      </div>

      {/* Reseller List */}
      {filteredResellers.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Store className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No resellers found. Add your first reseller to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredResellers.map(reseller => {
            const balance = getResellerBalance(reseller.id);
            return (
              <div key={reseller.id} className={`bg-white rounded-xl border border-gray-200 p-5 ${!reseller.isActive ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800">{reseller.name}</h3>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium ${typeColors[reseller.type]}`}>
                      {reseller.type}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(reseller)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(reseller.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm text-gray-600 mb-4">
                  {reseller.addresimport { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, MapPin, Phone, Store } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { getResellers, addReseller, updateReseller, deleteReseller, getResellerBalance } from '../store';
import { Reseller } from '../types';

export default function Resellers() {
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingReseller, setEditingReseller] = useState<Reseller | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');
  const [formData, setFormData] = useState({
    name: '',
    type: 'sari-sari' as Reseller['type'],
    address: '',
    contact: '',
  });

  useEffect(() => {
    loadResellers();
  }, []);

  function loadResellers() {
    setResellers(getResellers());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Check for duplicate name
    const existingResellers = getResellers();
    const duplicate = existingResellers.find(
      r => r.name.toLowerCase().trim() === formData.name.toLowerCase().trim() && 
           (!editingReseller || r.id !== editingReseller.id)
    );
    
    if (duplicate) {
      alert(`⚠️ A reseller named "${formData.name}" already exists! Please use a different name or edit the existing one.`);
      return;
    }
    
    if (editingReseller) {
      updateReseller({
        ...editingReseller,
        ...formData,
      });
    } else {
      addReseller({
        id: uuidv4(),
        ...formData,
        dateAdded: new Date().toISOString(),
        isActive: true,
      });
    }
    
    resetForm();
    loadResellers();
  }

  function handleEdit(reseller: Reseller) {
    setEditingReseller(reseller);
    setFormData({
      name: reseller.name,
      type: reseller.type,
      address: reseller.address,
      contact: reseller.contact,
    });
    setShowForm(true);
  }

  function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this reseller?')) {
      deleteReseller(id);
      loadResellers();
    }
  }

  function handleToggleActive(reseller: Reseller) {
    updateReseller({ ...reseller, isActive: !reseller.isActive });
    loadResellers();
  }

  function resetForm() {
    setShowForm(false);
    setEditingReseller(null);
    setFormData({
      name: '',
      type: 'sari-sari',
      address: '',
      contact: '',
    });
  }

  const filteredResellers = resellers.filter(r => {
    if (filter === 'active') return r.isActive;
    if (filter === 'inactive') return !r.isActive;
    return true;
  });

  const typeColors: Record<string, string> = {
    'grocery': 'bg-blue-100 text-blue-700',
    'pasalubong': 'bg-purple-100 text-purple-700',
    'sari-sari': 'bg-green-100 text-green-700',
    'other': 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex gap-2">
          {(['active', 'inactive', 'all'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filter === f 
                  ? 'bg-amber-700 text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Reseller
        </button>
      </div>

      {/* Reseller List */}
      {filteredResellers.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Store className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No resellers found. Add your first reseller to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredResellers.map(reseller => {
            const balance = getResellerBalance(reseller.id);
            return (
              <div key={reseller.id} className={`bg-white rounded-xl border border-gray-200 p-5 ${!reseller.isActive ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800">{reseller.name}</h3>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium ${typeColors[reseller.type]}`}>
                      {reseller.type}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(reseller)}
                      className="p-1.5 rounded-lg hover:bg-gray-100"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(reseller.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm text-gray-600 mb-4">
                  {reseller.address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="truncate">{reseller.address}</span>
                    </div>
                  )}
                  {reseller.contact && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{reseller.contact}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-100 pt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500">Balance</p>
                    <p className={`font-semibold ${balance.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      ₱{balance.balance.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Bottles at Store</p>
                    <p className="font-semibold text-gray-800">{balance.bottlesAtStore}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Total Collected</p>
                    <p className="font-semibold text-green-600">₱{balance.totalCollected.toLocaleString()}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleActive(reseller)}
                  className={`mt-3 w-full py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    reseller.isActive 
                      ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                      : 'bg-green-50 text-green-600 hover:bg-green-100'
                  }`}
                >
                  {reseller.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                {editingReseller ? 'Edit Reseller' : 'Add New Reseller'}
              </h3>
              <button onClick={resetForm} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="e.g., Aling Nena's Store"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                <select
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value as Reseller['type'] })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                >
                  <option value="sari-sari">Sari-Sari Store</option>
                  <option value="grocery">Grocery</option>
                  <option value="pasalubong">Pasalubong Store</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="Store address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                <input
                  type="text"
                  value={formData.contact}
                  onChange={e => setFormData({ ...formData, contact: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="09XX XXX XXXX"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-800"
                >
                  {editingReseller ? 'Update' : 'Add Reseller'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}s && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="truncate">{reseller.address}</span>
                    </div>
                  )}
                  {reseller.contact && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{reseller.contact}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-100 pt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500">Balance</p>
                    <p className={`font-semibold ${balance.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      ₱{balance.balance.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Bottles at Store</p>
                    <p className="font-semibold text-gray-800">{balance.bottlesAtStore}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Price/Bottle</p>
                    <p className="font-semibold text-gray-800">₱{reseller.pricePerBottle}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Total Collected</p>
                    <p className="font-semibold text-green-600">₱{balance.totalCollected.toLocaleString()}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleActive(reseller)}
                  className={`mt-3 w-full py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    reseller.isActive 
                      ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                      : 'bg-green-50 text-green-600 hover:bg-green-100'
                  }`}
                >
                  {reseller.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                {editingReseller ? 'Edit Reseller' : 'Add New Reseller'}
              </h3>
              <button onClick={resetForm} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="e.g., Aling Nena's Store"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                <select
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value as Reseller['type'] })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                >
                  <option value="sari-sari">Sari-Sari Store</option>
                  <option value="grocery">Grocery</option>
                  <option value="pasalubong">Pasalubong Store</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="Store address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                <input
                  type="text"
                  value={formData.contact}
                  onChange={e => setFormData({ ...formData, contact: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="09XX XXX XXXX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price per Bottle (₱) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.pricePerBottle}
                  onChange={e => setFormData({ ...formData, pricePerBottle: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-800"
                >
                  {editingReseller ? 'Update' : 'Add Reseller'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
