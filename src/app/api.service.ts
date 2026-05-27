import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from './product-list/product.model';

// Pagination response interface
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Query parameters for fetching products
export interface ProductQueryParams {
  category?: string;
  page?: number;
  pageSize?: number;
}

// API response for single product
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:3000/api/products';

  constructor(private http: HttpClient) { }

  /**
   * Fetch all products with optional filtering and pagination
   * @param category - Optional category filter
   * @param page - Page number (default: 1)
   * @param pageSize - Number of items per page (default: 10)
   * @returns Observable of paginated products
   */
  getProducts(params?: ProductQueryParams): Observable<PaginatedResponse<any>> {
    let httpParams = new HttpParams();

    if (params?.category) {
      httpParams = httpParams.set('category', params.category);
    }
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    if (params?.pageSize) {
      httpParams = httpParams.set('pageSize', params.pageSize.toString());
    }

    return this.http.get<PaginatedResponse<Product>>(this.apiUrl, { params: httpParams });
  }

  /**
   * Add a new product with server-side validations
   * Server validates:
   * - SKU must be unique
   * - Price must be a positive value
   * - Name and category are required
   * @param product - Product to add
   * @returns Observable of the created product response
   */
  addProduct(product: Partial<Product>): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(this.apiUrl, product);
  }

  /**
   * Fetch products with low stock (quantity < 10)
   * Results are sorted by stock quantity in ascending order
   * @returns Observable of low stock products
   */
  getLowStockProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/low-stock`);
  }

  /**
   * Fetch a single product by ID
   * @param id - Product ID
   * @returns Observable of the product
   */
  getProductById(id: string | number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  /**
   * Update an existing product
   * @param id - Product ID
   * @param product - Updated product data
   * @returns Observable of the updated product
   */
  updateProduct(id: string | number, product: Partial<Product>): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(`${this.apiUrl}/${id}`, product);
  }

  /**
   * Delete a product by ID
   * @param id - Product ID
   * @returns Observable of the delete response
   */
  deleteProduct(id: string | number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
