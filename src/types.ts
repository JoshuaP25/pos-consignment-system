export interface Reseller {
  id: string;
  name: string;
  type: 'grocery' | 'pasalubong' | 'sari-sari' | 'other';
  address: string;
  contact: string;
  pricePerBottle: number;
  dateAdded: string;
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  pricePerBottle: number;
  totalStock: number;
}

export interface Delivery {
  id: string;
  resellerId: string;
  productId: string;
  quantity: number;
  date: string;
  notes: string;
}

export interface Collection {
  id: string;
  resellerId: string;
  productId: string;
  amount: number;
  bottlesSold: number;
  date: string;
  notes: string;
}

export interface StockReturn {
  id: string;
  resellerId: string;
  productId: string;
  quantity: number;
  date: string;
  reason: string;
}

export interface ResellerStock {
  resellerId: string;
  productId: string;
  currentStock: number;
  lastUpdated: string;
}
