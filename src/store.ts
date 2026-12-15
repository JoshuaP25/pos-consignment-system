import { Reseller, Product, Delivery, Collection, StockReturn, ResellerStock } from './types';

const KEYS = {
  resellers: 'vinegar_resellers',
  products: 'vinegar_products',
  deliveries: 'vinegar_deliveries',
  collections: 'vinegar_collections',
  stockReturns: 'vinegar_stock_returns',
  resellerStock: 'vinegar_reseller_stock',
};

function getItem<T>(key: string, defaultValue: T[]): T[] {
  const data = localStorage.getItem(key);
  if (!data) return defaultValue;
  try {
    return JSON.parse(data);
  } catch {
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T[]): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Resellers
export function getResellers(): Reseller[] {
  return getItem<Reseller>(KEYS.resellers, []);
}

export function saveResellers(resellers: Reseller[]): void {
  setItem(KEYS.resellers, resellers);
}

export function addReseller(reseller: Reseller): void {
  const resellers = getResellers();
  resellers.push(reseller);
  saveResellers(resellers);
}

export function updateReseller(reseller: Reseller): void {
  const resellers = getResellers();
  const index = resellers.findIndex(r => r.id === reseller.id);
  if (index !== -1) {
    resellers[index] = reseller;
    saveResellers(resellers);
  }
}

export function deleteReseller(id: string): void {
  const resellers = getResellers().filter(r => r.id !== id);
  saveResellers(resellers);
}

// Products
export function getProducts(): Product[] {
  const defaults: Product[] = [
    { id: 'default-1', name: 'Spiced Vinegar (Regular)', pricePerBottle: 35, totalStock: 0 },
    { id: 'default-2', name: 'Spiced Vinegar (Spicy)', pricePerBottle: 40, totalStock: 0 },
  ];
  const data = localStorage.getItem(KEYS.products);
  if (!data) {
    setItem(KEYS.products, defaults);
    return defaults;
  }
  return getItem<Product>(KEYS.products, defaults);
}

export function saveProducts(products: Product[]): void {
  setItem(KEYS.products, products);
}

export function addProduct(product: Product): void {
  const products = getProducts();
  products.push(product);
  saveProducts(products);
}

export function updateProduct(product: Product): void {
  const products = getProducts();
  const index = products.findIndex(p => p.id === product.id);
  if (index !== -1) {
    products[index] = product;
    saveProducts(products);
  }
}

// Deliveries
export function getDeliveries(): Delivery[] {
  return getItem<Delivery>(KEYS.deliveries, []);
}

export function saveDeliveries(deliveries: Delivery[]): void {
  setItem(KEYS.deliveries, deliveries);
}

export function addDelivery(delivery: Delivery): void {
  const deliveries = getDeliveries();
  deliveries.push(delivery);
  saveDeliveries(deliveries);

  // Update reseller stock
  updateResellerStock(delivery.resellerId, delivery.productId, delivery.quantity);
  
  // Reduce main inventory
  reduceMainStock(delivery.productId, delivery.quantity);
}

// Collections
export function getCollections(): Collection[] {
  return getItem<Collection>(KEYS.collections, []);
}

export function saveCollections(collections: Collection[]): void {
  setItem(KEYS.collections, collections);
}

export function addCollection(collection: Collection): void {
  const collections = getCollections();
  collections.push(collection);
  saveCollections(collections);

  // Update reseller stock (reduce by bottles sold)
  updateResellerStock(collection.resellerId, collection.productId || 'default-1', -collection.bottlesSold);
}

// Stock Returns
export function getStockReturns(): StockReturn[] {
  return getItem<StockReturn>(KEYS.stockReturns, []);
}

export function addStockReturn(stockReturn: StockReturn): void {
  const returns = getStockReturns();
  returns.push(stockReturn);
  setItem(KEYS.stockReturns, returns);

  // Update reseller stock (reduce)
  updateResellerStock(stockReturn.resellerId, stockReturn.productId, -stockReturn.quantity);
  
  // Add back to main inventory
  addMainStock(stockReturn.productId, stockReturn.quantity);
}

// Reseller Stock
export function getResellerStock(): ResellerStock[] {
  return getItem<ResellerStock>(KEYS.resellerStock, []);
}

export function saveResellerStock(stock: ResellerStock[]): void {
  setItem(KEYS.resellerStock, stock);
}

function updateResellerStock(resellerId: string, productId: string, quantityChange: number): void {
  const stock = getResellerStock();
  const index = stock.findIndex(s => s.resellerId === resellerId && s.productId === productId);
  
  if (index !== -1) {
    stock[index].currentStock = Math.max(0, stock[index].currentStock + quantityChange);
    stock[index].lastUpdated = new Date().toISOString();
  } else {
    stock.push({
      resellerId,
      productId,
      currentStock: Math.max(0, quantityChange),
      lastUpdated: new Date().toISOString(),
    });
  }
  
  saveResellerStock(stock);
}

function reduceMainStock(productId: string, quantity: number): void {
  const products = getProducts();
  const index = products.findIndex(p => p.id === productId);
  if (index !== -1) {
    products[index].totalStock = Math.max(0, products[index].totalStock - quantity);
    saveProducts(products);
  }
}

function addMainStock(productId: string, quantity: number): void {
  const products = getProducts();
  const index = products.findIndex(p => p.id === productId);
  if (index !== -1) {
    products[index].totalStock += quantity;
    saveProducts(products);
  }
}

export function addMainStockDirect(productId: string, quantity: number): void {
  addMainStock(productId, quantity);
}

// Calculate reseller balance
export function getResellerBalance(resellerId: string): { totalDelivered: number; totalCollected: number; balance: number; bottlesAtStore: number } {
  const deliveries = getDeliveries().filter(d => d.resellerId === resellerId);
  const collections = getCollections().filter(c => c.resellerId === resellerId);
  const returns = getStockReturns().filter(r => r.resellerId === resellerId);
  const resellerStock = getResellerStock().filter(s => s.resellerId === resellerId);
  const reseller = getResellers().find(r => r.id === resellerId);
  const price = reseller?.pricePerBottle || 0;

  const totalDeliveredBottles = deliveries.reduce((sum, d) => sum + d.quantity, 0);
  const totalCollectedBottles = collections.reduce((sum, c) => sum + c.bottlesSold, 0);
  const totalReturnedBottles = returns.reduce((sum, r) => sum + r.quantity, 0);
  
  const totalDelivered = totalDeliveredBottles * price;
  const totalCollected = collections.reduce((sum, c) => sum + c.amount, 0);
  
  const bottlesAtStore = resellerStock.reduce((sum, s) => sum + s.currentStock, 0);
  
  // Balance = (delivered - returned - collected) * price
  const unsoldBottles = totalDeliveredBottles - totalCollectedBottles - totalReturnedBottles;
  const balance = Math.max(0, unsoldBottles * price);

  return {
    totalDelivered,
    totalCollected,
    balance,
    bottlesAtStore,
  };
}

// Get all data for reset
export function resetAllData(): void {
  Object.values(KEYS).forEach(key => localStorage.removeItem(key));
}
