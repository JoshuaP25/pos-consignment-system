import { useState, useEffect } from 'react';
import { Plus, Truck, X, Calendar } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { getDeliveries, addDelivery, getResellers, getProducts, saveDeliveries } from '../store';
import { Delivery, Reseller, Product } from '../types';

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filterReseller, setFilterReseller] = useState('');
  const [formData, setFormData] = useState({
    resellerId: '',
    productId: '',
    quantity: 0,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  function loadData() {
    setDeliveries(getDeliveries().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setResellers(getResellers().filter(r => r.isActive));
    setProducts(getProducts());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    addDelivery({
      id: uuidv4(),
      ...formData,
    });
    
    resetForm();
    loadData();
  }

  function resetForm() {
    setShowForm(false);
    setFormData({
      resellerId: '',
      productId: '',
      quantity: 0,
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  }

  function getResellerName(id: string): string {
    return resellers.find(r => r.id === id)?.name || 'Unknown';
  }

  function getProductName(id: string): string {
    return products.find(p => p.id === id)?.name || 'Unknown';
  }

  const filteredDeliveries = filterReseller 
    ? deliveries.filter(d => d.resellerId === filterReseller)
    : deliveries;

  // Group deliveries by reseller
  const deliveriesByReseller = filteredDeliveries.reduce((acc, delivery) => {
    if (!acc[delivery.resellerId]) {
      acc[delivery.resellerId] = [];
    }
    acc[delivery.resellerId].push(delivery);
    return acc;
  }, {} as Record<string, Delivery[]>);

  // Show recent 50
  const recentDeliveries = filteredDeliveries.slice(0, 50);

  return (
    <div className="space-y-6">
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
          className="flex items-center gap-2 px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Record Delivery
        </button>
      </div>

      {/* Delivery List */}
      {recentDeliveries.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Truck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No deliveries recorded yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reseller</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentDeliveries.map(delivery => (
                  <tr key={delivery.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-800">
                      {new Date(delivery.date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">
                      {getResellerName(delivery.resellerId)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {getProductName(delivery.productId)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                        {delivery.quantity} bottles
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 max-w-[200px] truncate">
                      {delivery.notes || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredDeliveries.length > 50 && (
            <div className="px-4 py-3 bg-gray-50 text-sm text-gray-500 text-center">
              Showing 50 of {filteredDeliveries.length} deliveries
            </div>
          )}
        </div>
      )}

      {/* Add Delivery Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">Record Delivery</h3>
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
                  onChange={e => setFormData({ ...formData, resellerId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                >
                  <option value="">Select reseller...</option>
                  {resellers.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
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
                    <option key={p.id} value={p.id}>{p.name} (Available: {p.totalStock})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity (bottles) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.quantity || ''}
                  onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="Number of bottles delivered"
                />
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
                  placeholder="Optional notes..."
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
                  Record Delivery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
