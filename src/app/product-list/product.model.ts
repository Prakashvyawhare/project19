export interface Product {
  id: string | number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock_quantity: number;
  created_at: Date | string;
}
