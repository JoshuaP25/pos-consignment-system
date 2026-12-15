import { useState, useEffect } from 'react';
import { 
  Users, 
  Package, 
  DollarSign, 
  Truck,
  AlertTriangle
} from 'lucide-react';
import { getResellers, getProducts, getCollections, getResellerBalance } from '../store';
import { Reseller, Product } from '../types';

export default function Dashboard() {
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState({
    totalResellers: 0,
    totalStock: 0,
    totalBalance: 0,
    totalCollected: 0,
    totalBottlesAtStores: 0,
    totalDelivered: 0,
  });
  const [topResellers, setTopResellers] = useState<{ name: string; balance: number; bottles: number }[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  function loadData() {
    const res = getResellers().filter(r => r.isActive);
    const prod = getProducts();

    let totalBalance = 0;
    let totalCollected = 0;
    let totalBottlesAtStores = 0;
    let totalDelivered = 0;

    const resellerSummaries = res.map(r => {
      const balance = getResellerBalance(r.id);
      totalBalance += balance.balance;
      totalCollected += balance.totalCollected;
      totalBottlesAtStores += balance.bottlesAtStore;
      totalDelivered += balance.totalDelivered;
      return { name: r.name, balance: balance.balance, bottles: balance.bottlesAtStore };
    });

    // Sort by balance descending
    resellerSummaries.sort((a, b) => b.balance - a.balance);

    setResellers(res);
    setProducts(prod);
    setStats({
      totalResellers: res.length,
      totalStock: prod.reduce((sum, p) => sum + p.totalStock, 0),
      totalBalance,
      totalCollected,
      totalBottlesAtStores,
      totalDelivered,
    });
    setTopResellers(resellerSummaries.slice(0, 5));
  }

  const thisWeekCollections = getCollections().filter(c => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return new Date(c.date) >= weekAgo;
  });

  const thisWeekAmount = thisWeekCollections.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Resellers"
          value={stats.totalResellers.toString()}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Main Stock"
          value={`${stats.totalStock} bottles`}
          icon={Package}
          color="green"
        />
        <StatCard
          title="Total Outstanding"
          value={`₱${stats.totalBalance.toLocaleString()}`}
          icon={DollarSign}
          color="red"
        />
        <StatCard
          title="Bottles at Stores"
          value={stats.totalBottlesAtStores.toString()}
          icon={Truck}
          color="purple"
        />
      </div>

      {/* This Week Summary */}
      <div className="bg-gradient-to-r from-amber-600 to-amber-800 rounded-xl p-6 text-white">
        <h3 className="text-lg font-semibold mb-2">This Week's Collection</h3>
        <p className="text-3xl font-bold">₱{thisWeekAmount.toLocaleString()}</p>
        <p className="text-amber-200 mt-1">{thisWeekCollections.length} collection(s) recorded</p>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Balances */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Top Outstanding Balances
          </h3>
          {topResellers.length === 0 ? (
            <p className="text-gray-500 text-sm">No resellers yet. Add your first reseller to get started!</p>
          ) : (
            <div className="space-y-3">
              {topResellers.map((r, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.bottles} bottles at store</p>
                  </div>
                  <span className="font-semibold text-red-600">₱{r.balance.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Inventory Status */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-green-500" />
            Inventory Status
          </h3>
          {products.length === 0 ? (
            <p className="text-gray-500 text-sm">No products configured yet.</p>
          ) : (
            <div className="space-y-3">
              {products.map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{p.name}</p>
                    <p className="text-xs text-gray-500">₱{p.pricePerBottle} per bottle</p>
                  </div>
                  <div className="text-right">
                    <span className={`font-semibold ${p.totalStock < 20 ? 'text-red-600' : 'text-green-600'}`}>
                      {p.totalStock}
                    </span>
                    <p className="text-xs text-gray-500">in stock</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-800 mb-4">Quick Guide</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
            <h4 className="font-medium text-blue-800 text-sm mb-1">1. Add Resellers</h4>
            <p className="text-xs text-blue-600">Add your grocery, sari-sari stores, and pasalubong shops</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border border-green-100">
            <h4 className="font-medium text-green-800 text-sm mb-1">2. Record Deliveries</h4>
            <p className="text-xs text-green-600">Log stock deliveries to each reseller location</p>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
            <h4 className="font-medium text-amber-800 text-sm mb-1">3. Weekly Collection</h4>
            <p className="text-xs text-amber-600">Record payments and bottles sold during weekly visits</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: { title: string; value: string; icon: any; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
