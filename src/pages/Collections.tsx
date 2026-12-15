import { useState, useEffect } from 'react';
import { Plus, DollarSign, X, Calculator } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { getCollections, addCollection, getResellers, getProducts, getResellerBalance } from '../store';
import { Collection, Reseller, Product } from '../types';

export default function Collections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filterReseller, setFilterReseller] = useState('');
  const [selectedReseller, setSelectedReseller] = useState('');
  const [formData, setFormData] = useState({
    resellerId: '',
    productId: '',
    bottlesSold: 0,
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Auto-calculate amount when reseller or bottles change
    if (selectedReseller && formData.bottlesSold > 0) {
      const reseller = resellers.find(r => r.id === selectedReseller);
      if (reseller) {
        setFormData(prev => ({
          ...prev,
          amount: formData.bottlesSold * reseller.pricePerBottle,
        }));
      }
    }
  }, [formData.bottlesSold, selectedReseller]);

  function loadData() {
    setCollections(getCollections().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setResellers(getResellers().filter(r => r.isActive));
    setProducts(getProducts());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    addCollection({
      id: uuidv4(),
      ...formData,
    });
    
    resetForm();
    loadData();
  }

  function handleResellerSelect(resellerId: string) {
    setSelectedReseller(resellerId);
    setFormData({ ...formData, resellerId });
  }

  function resetForm() {
    setShowForm(false);
    setSelectedReseller('');
    setFormData({
      resellerId: '',
      productId: '',
      bottlesSold: 0,
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  }

  function getResellerName(id: string): string {
    return resellers.find(r => r.id === id)?.name || 'Unknown';
  }

  const filteredCollections = filterReseller 
    ? collections.filter(c => c.resellerId === filterReseller)
    : collections;

  // Summary
  const totalCollected = filteredCollections.reduce((sum, c) => sum + c.amount, 0);
  const totalBottles = filteredCollections.reduce((sum, c) => sum + c.bottlesSold, 0);

  // This week
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisWeekCollections = collections.filter(c => new Date(c.date) >= weekAgo);
  const thisWeekTotal = thisWeekCollections.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-sm text-gray-500">This Week</p>
          <p className="text-2xl font-bold text-green-600">₱{thisWeekTotal.toLocaleString()}</p>
          <p className="text-xs text-gray-400">{thisWeekCollections.length} collections</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total Collected (Filtered)</p>
          <p className="text-2xl font-bold text-gray-800">₱{totalCollected.toLocaleString()}</p>
          <p className="text-xs text-gray-400">{totalBottles} bottles sold</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total Collections</p>
          <p className="text-2xl font-bold text-gray-800">{collections.length}</p>
          <p className="text-xs text-gray-400">records</p>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <select
            value={filterReseller}
            onChange={e => setFilterReseller(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500"
          >
            <option value="">All Resellers</option>
            {resellers.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Record Collection
        </button>
      </div>

      {/* Collections List */}
      {filteredCollections.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No collections recorded yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reseller</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bottles Sold</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCollections.slice(0, 50).map(collection => (
                  <tr key={collection.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-800">
                      {new Date(collection.date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">
                      {getResellerName(collection.resellerId)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        {collection.bottlesSold} bottles
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-green-600">
                      ₱{collection.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 max-w-[200px] truncate">
                      {collection.notes || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredCollections.length > 50 && (
            <div className="px-4 py-3 bg-gray-50 text-sm text-gray-500 text-center">
              Showing 50 of {filteredCollections.length} collections
            </div>
          )}
        </div>
      )}

      {/* Add Collection Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">Record Collection</h3>
              <button onClick={resetForm} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reseller *</label>
                <select
                  required
                  value={formData.resellerId}
                  onChange={e => handleResellerSelect(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                >
                  <option value="">Select reseller...</option>
                  {resellers.map(r => {
                    const balance = getResellerBalance(r.id);
                    return (
                      <option key={r.id} value={r.id}>
                        {r.name} (Balance: ₱{balance.balance} | {balance.bottlesAtStore} bottles)
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Show reseller info */}
              {selectedReseller && (() => {
                const reseller = resellers.find(r => r.id === selectedReseller);
                const balance = getResellerBalance(selectedReseller);
                if (!reseller) return null;
                return (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-500">Price/bottle:</span>
                        <span className="font-medium ml-1">₱{reseller.pricePerBottle}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Bottles at store:</span>
                        <span className="font-medium ml-1">{balance.bottlesAtStore}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Current balance:</span>
                        <span className="font-medium ml-1 text-red-600">₱{balance.balance}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product *</label>
                <select
                  required
                  value={formData.productId}
                  onChange={e => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                >
                  <option value="">Select product...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bottles Sold *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.bottlesSold || ''}
                  onChange={e => setFormData({ ...formData, bottlesSold: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="Number of bottles sold"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount Collected (₱) *</label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.amount || ''}
                    onChange={e => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    placeholder="Amount received"
                  />
                  <Calculator className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
                </div>
                <p className="text-xs text-gray-400 mt-1">Auto-calculated based on bottles × price. You can override.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  rows={2}
                  placeholder="Optional notes (e.g., partial payment, new orders)..."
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
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Record Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
