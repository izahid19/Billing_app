export interface Product {
  id: string;
  barcode: string;
  name: string;
  brand?: string;
  category?: string;
  imageUrl?: string;
  quantityStr?: string; // e.g. "500g"
  price: number;
  gstRate: number;
  hsnCode: string;
  unit: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ShopInfo {
  name: string;
  address: string;
  phone: string;
  gstin: string;
  email: string;
}
