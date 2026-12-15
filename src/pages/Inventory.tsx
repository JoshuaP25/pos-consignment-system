import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Package, X, ArrowDown } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { getProducts, saveProducts, addProduct, addMainStockDirect } from '../store';
import { Product } from '../types';

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showAddStock, setShowAddStock] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [stockProductId, setStockProductId] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    pricePerBottle: 35,
    totalStock: 0,
  });
  const [addStockQty, setAddStockQty] = useState(0);

  useEffect(() => {
    loadProducts();
  }, []);

  function loadProducts() {
    setProducts(getProducts());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    if (editingProduct) {
      const updated = { ...editingProduct, name: formData.name, pricePerBottle: formData.pricePerBottle };
      const all = getProducts();
      const idx = all.findIndex(p => p.id === editingProduct.id);
      if (idx !== -1) {
        all[idx] = updated;
        saveProducts(all);
      }
    } else {
      addProduct({
        id: uuidv4(),
        name: formData.name,
        pricePerBottle: formData.pricePerBottle,
        totalStock: formData.totalStock,
      });
    }
    
    resetForm();
    loadProducts();
  }

  function handleAddStock(e: React.FormEvent) {
    e.preventDefault();
    if (stockProductId && addStockQty > 0) {
      addMainStockDirect(stockProductId, addStockQty);
      setAddStockQty(0);
      setShowAddStock(false);
      loadProducts();
    }
  }

  function handleEdit(product: Product) {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      pricePerBottle: product.pricePerBottle,
      totalStock: product.totalStock,
    });
    setShowForm(true);
  }

  function handleDelete(product: Product) {
    if (confirm(`Are you sure you want to delete "${product.name}"? This will remove it from your inventory.`)) {
      const allProducts = getProducts().filter(p => p.id !== product.id);
      saveProducts(allProducts);
      loadProducts();
    }
  }

  function resetForm() {
    setShowForm(false);
    setEditingProduct(null);
    setFormData({ name: '', pricePerBottle: 35, totalStock: 0 });
  }

  const totalStock = products.reduce((sum, p) => sum + p.totalStock, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500">Total bottles in your warehouse: <span className="font-semibold text-gray-800">{totalStock}</span></p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddStock(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <ArrowDown className="w-4 h-4" />
            Add Stock
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No products yet. Add your first product!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map(product => (
            <div key={product.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{product.name}</h3>
                  <p className="text-sm text-gray-500">₱{product.pricePerBottle} per bottle</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleEdit(product)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(product)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="mt-4 p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-xs text-gray-500 mb-1">Available Stock</p>
                <p className={`text-3xl font-bold ${product.totalStock < 20 ? 'text-red-600' : 'text-green-600'}`}>
                  {product.totalStock}
                </p>
                <p className="text-xs text-gray-500 mt-1">bottles</p>
              </div>

              {product.totalStock < 20 && (
                <p className="mt-3 text-xs text-red-600 bg-red-50 p-2 rounded-lg text-center">
                  ⚠️ Low stock! Consider restocking.
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Product Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={resetForm} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="e.g., Spiced Vinegar (Regular)"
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
              {!editingProduct && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Initial Stock</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.totalStock}
                    onChange={e => setFormData({ ...formData, totalStock: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>
              )}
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
                  {editingProduct ? 'Update' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Stock Modal */}
      {showAddStock && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">Add Stock to Warehouse</h3>
              <button onClick={() => setShowAddStock(false)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddStock} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product *</label>
                <select
                  required
                  value={stockProductId}
                  onChange={e => setStockProductId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                >
                  <option value="">Select product...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Current: {p.totalStock})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity to Add *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={addStockQty || ''}
                  onChange={e => setAddStockQty(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="Number of bottles"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddStock(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Add Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
