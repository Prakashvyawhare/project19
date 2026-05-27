# Product Management API Methods

## Overview
This document describes all the API methods available in the `ApiService` for managing products.

## API Service Methods

### 1. Get All Products (with Pagination & Filtering)
**Method:** `getProducts(params?: ProductQueryParams)`

**Purpose:** Fetch all products with support for pagination and category filtering

**Parameters:**
- `category` (optional): Filter products by category
- `page` (optional): Page number (default: 1)
- `pageSize` (optional): Number of items per page (default: 10)

**Returns:** `Observable<PaginatedResponse<Product>>`

**Response Structure:**
```json
{
  "data": [...],
  "total": 50,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}
```

**Usage Example:**
```typescript
// Fetch all products (first page, 10 items)
this.apiService.getProducts().subscribe(response => {
  console.log(response.data);
});

// Fetch products by category with pagination
this.apiService.getProducts({
  category: 'Electronics',
  page: 2,
  pageSize: 20
}).subscribe(response => {
  console.log(response.data);
});
```

---

### 2. Add a New Product
**Method:** `addProduct(product: Partial<Product>)`

**Purpose:** Create a new product with server-side validations

**Server-Side Validations:**
- SKU must be unique
- Price must be a positive value (> 0)
- Name and category are required
- Stock quantity must be non-negative

**Parameters:**
- `product`: Product object with fields:
  - `name` (required): String
  - `sku` (required): String (must be unique)
  - `category` (required): String
  - `price` (required): Number (must be > 0)
  - `stock_quantity` (required): Number (must be >= 0)
  - `created_at` (optional): Timestamp

**Returns:** `Observable<ApiResponse<Product>>`

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "id": "uuid-or-id",
    "name": "Product Name",
    "sku": "PROD-001",
    "category": "Electronics",
    "price": 99.99,
    "stock_quantity": 100,
    "created_at": "2026-05-27T10:00:00Z"
  },
  "message": "Product created successfully"
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "sku": ["SKU must be unique"],
    "price": ["Price must be greater than 0"]
  }
}
```

**Usage Example:**
```typescript
const newProduct: Partial<Product> = {
  name: 'Laptop',
  sku: 'LAP-001',
  category: 'Electronics',
  price: 999.99,
  stock_quantity: 50
};

this.apiService.addProduct(newProduct).subscribe({
  next: (response) => {
    if (response.success) {
      console.log('Product created:', response.data);
    }
  },
  error: (error) => {
    console.error('Validation errors:', error.error.errors);
  }
});
```

---

### 3. Get Low Stock Products
**Method:** `getLowStockProducts()`

**Purpose:** Fetch products with stock quantity less than 10, sorted by stock quantity (lowest first)

**Parameters:** None

**Returns:** `Observable<Product[]>`

**Response Structure:**
```json
[
  {
    "id": "uuid-1",
    "name": "Product A",
    "sku": "PROD-A",
    "category": "Electronics",
    "price": 50.00,
    "stock_quantity": 2,
    "created_at": "2026-05-20T10:00:00Z"
  },
  {
    "id": "uuid-2",
    "name": "Product B",
    "sku": "PROD-B",
    "category": "Accessories",
    "price": 25.00,
    "stock_quantity": 5,
    "created_at": "2026-05-21T10:00:00Z"
  }
]
```

**Usage Example:**
```typescript
this.apiService.getLowStockProducts().subscribe({
  next: (products) => {
    console.log('Low stock items:', products);
  }
});
```

---

### 4. Get Product by ID
**Method:** `getProductById(id: string | number)`

**Purpose:** Fetch a single product by its ID

**Parameters:**
- `id`: Product ID (string or number)

**Returns:** `Observable<Product>`

**Usage Example:**
```typescript
this.apiService.getProductById('uuid-123').subscribe(product => {
  console.log(product);
});
```

---

### 5. Update Product
**Method:** `updateProduct(id: string | number, product: Partial<Product>)`

**Purpose:** Update an existing product

**Parameters:**
- `id`: Product ID
- `product`: Partial product object with fields to update

**Returns:** `Observable<ApiResponse<Product>>`

**Usage Example:**
```typescript
const updates: Partial<Product> = {
  price: 89.99,
  stock_quantity: 150
};

this.apiService.updateProduct('uuid-123', updates).subscribe({
  next: (response) => {
    console.log('Product updated:', response.data);
  }
});
```

---

### 6. Delete Product
**Method:** `deleteProduct(id: string | number)`

**Purpose:** Delete a product by its ID

**Parameters:**
- `id`: Product ID

**Returns:** `Observable<ApiResponse<void>>`

**Usage Example:**
```typescript
this.apiService.deleteProduct('uuid-123').subscribe({
  next: (response) => {
    if (response.success) {
      console.log('Product deleted successfully');
    }
  }
});
```

---

## Interfaces

### ProductQueryParams
```typescript
interface ProductQueryParams {
  category?: string;
  page?: number;
  pageSize?: number;
}
```

### PaginatedResponse<T>
```typescript
interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
```

### ApiResponse<T>
```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}
```

### Product
```typescript
interface Product {
  id: string | number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock_quantity: number;
  created_at: Date | string;
}
```

---

## Implementation Notes

1. **API Base URL:** All requests are sent to `/api/products`
2. **HTTP Client:** The service uses Angular's `HttpClient` which must be provided via `provideHttpClient()` in app config
3. **Error Handling:** Always subscribe with error handler to catch validation and network errors
4. **Loading State:** Implement loading indicators during API calls for better UX
5. **Type Safety:** All methods are fully typed for better IDE support and compile-time safety
