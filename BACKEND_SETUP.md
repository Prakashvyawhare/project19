# Backend Setup & API Implementation Guide

## Quick Start - Run Backend Server

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

### Step 2: Configure Environment
Create/update `.env` file:
```env
PORT=3000
HOST=localhost
NODE_ENV=development
CORS_ORIGIN=http://localhost:4200
API_PREFIX=/api
```

### Step 3: Start Server
```bash
npm run dev
```

Server will start on `http://localhost:3000`

## Backend Structure

### Key Files Created:

1. **`src/server.ts`** - Main Express application
   - CORS middleware configuration
   - All middleware setup
   - Route registration
   - Error handling

2. **`src/routes/productRoutes.ts`** - Product API routes
   ```
   GET    /api/products              - Get all products (paginated)
   POST   /api/products              - Create product
   GET    /api/products/:id          - Get single product
   PUT    /api/products/:id          - Update product
   DELETE /api/products/:id          - Delete product
   GET    /api/products/low-stock    - Get low stock items
   ```

3. **`src/controllers/productController.ts`** - Request handlers
   - Handles all business logic
   - Input validation
   - Database operations
   - Response formatting

4. **`src/validators/productValidator.ts`** - Joi validation schemas
   - `createProductSchema` - Validates new products
   - `updateProductSchema` - Validates updates
   - `queryParamsSchema` - Validates query parameters
   - Custom error messages

5. **`src/database/productDatabase.ts`** - In-memory database
   - Mock data storage
   - CRUD operations
   - Low stock queries
   - SKU uniqueness checks

6. **`src/middleware/errorHandler.ts`** - Error handling
   - Global error handler
   - 404 handler
   - Safe error responses

## Middleware Configuration

### CORS
```typescript
cors({
  origin: process.env.CORS_ORIGIN || ['http://localhost:4200'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
})
```

### Security
- **Helmet**: HTTP security headers
- **Compression**: Response compression
- **Morgan**: Request logging
- **Input validation**: Joi schemas

## API Endpoints Summary

### Products

#### 1. Fetch All Products (Paginated)
```typescript
// Request
GET /api/products?page=1&pageSize=10&category=Electronics

// Angular Implementation
this.apiService.getProducts({
  page: 1,
  pageSize: 10,
  category: 'Electronics'
}).subscribe(response => {
  console.log(response.data);  // Array of products
  console.log(response.total);  // Total count
});
```

#### 2. Create Product
```typescript
// Request
POST /api/products
{
  "name": "Wireless Mouse",
  "sku": "MOUSE-001",
  "category": "Accessories",
  "price": 29.99,
  "stock_quantity": 150
}

// Angular Implementation
const newProduct: Partial<Product> = {
  name: "Wireless Mouse",
  sku: "MOUSE-001",
  category: "Accessories",
  price: 29.99,
  stock_quantity: 150
};

this.apiService.addProduct(newProduct).subscribe({
  next: (response) => {
    if (response.success) {
      console.log('Created:', response.data);
    }
  },
  error: (error) => {
    console.error(error.error.errors);  // Validation errors
  }
});
```

#### 3. Get Product by ID
```typescript
// Request
GET /api/products/uuid-123

// Angular Implementation
this.apiService.getProductById('uuid-123').subscribe(product => {
  console.log(product);
});
```

#### 4. Update Product
```typescript
// Request
PUT /api/products/uuid-123
{
  "price": 24.99,
  "stock_quantity": 100
}

// Angular Implementation
const updates: Partial<Product> = {
  price: 24.99,
  stock_quantity: 100
};

this.apiService.updateProduct('uuid-123', updates).subscribe(response => {
  console.log(response.data);
});
```

#### 5. Delete Product
```typescript
// Request
DELETE /api/products/uuid-123

// Angular Implementation
this.apiService.deleteProduct('uuid-123').subscribe(response => {
  if (response.success) {
    console.log('Deleted successfully');
  }
});
```

#### 6. Get Low Stock Products
```typescript
// Request
GET /api/products/low-stock

// Angular Implementation
this.apiService.getLowStockProducts().subscribe(products => {
  console.log(products);  // Array of products with stock < 10
});
```

## Validation Rules

### Create Product Validation

| Field | Rules | Errors |
|-------|-------|--------|
| `name` | Required, 3-255 chars | Name is required, Name must be at least 3 characters |
| `sku` | Required, unique, [A-Z0-9-], max 50 | SKU is required, SKU must contain only uppercase letters, numbers, and hyphens, SKU must be unique |
| `category` | Required, 2-100 chars | Category is required, Category must be at least 2 characters |
| `price` | Required, > 0, decimal | Price is required, Price must be greater than 0 |
| `stock_quantity` | Required, integer, >= 0 | Stock quantity is required, Stock quantity must be a whole number |

### Update Product Validation

Same rules as create, but all fields are optional. At least one field must be provided.

## Testing the API

### Using cURL

```bash
# Get all products
curl http://localhost:3000/api/products

# Create product
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Wireless Mouse",
    "sku": "MOUSE-001",
    "category": "Accessories",
    "price": 29.99,
    "stock_quantity": 150
  }'

# Get low stock
curl http://localhost:3000/api/products/low-stock

# Update product
curl -X PUT http://localhost:3000/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{"price": 24.99}'

# Delete product
curl -X DELETE http://localhost:3000/api/products/1
```

### Using Postman
1. Import the endpoints listed above
2. Set request body for POST/PUT to JSON
3. Test with different payloads
4. Check validation responses

## Error Response Format

All errors follow standard format:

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

## Frontend Integration

The Angular `ApiService` is already configured to work with this backend:

```typescript
// api.service.ts
private apiUrl = '/api/products';

// All methods use relative URLs
// Update proxy in angular.json or use environment baseUrl
```

### Option 1: Use Proxy (Development)
Update `angular.json`:
```json
"serve": {
  "options": {
    "proxyConfig": "proxy.conf.json"
  }
}
```

Create `proxy.conf.json`:
```json
{
  "/api": {
    "target": "http://localhost:3000",
    "secure": false
  }
}
```

### Option 2: Use Environment BaseUrl
Update `api.service.ts`:
```typescript
constructor(private http: HttpClient) {
  this.apiUrl = environment.apiUrl + '/api/products';
}
```

## Production Deployment

1. Build backend:
   ```bash
   npm run build
   ```

2. Set environment variables:
   ```bash
   PORT=3000
   NODE_ENV=production
   CORS_ORIGIN=https://yourdomain.com
   ```

3. Start server:
   ```bash
   npm start
   ```

## Troubleshooting

### CORS Error
- Check `CORS_ORIGIN` environment variable
- Ensure frontend URL matches exactly
- Test with: `curl -i http://localhost:3000/api/products`

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

### Validation Errors
Check the error response for specific field issues and review validation rules above.

### Database Reset
Refresh the page or restart the server - all data resets to sample data.

## Next Steps

1. ✅ Backend server running on port 3000
2. ✅ All API endpoints implemented
3. ✅ Joi validation configured
4. ✅ CORS middleware enabled
5. Next: Update Angular `api.service.ts` baseUrl if needed
6. Next: Test endpoints with frontend
