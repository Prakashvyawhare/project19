// API Methods Usage Examples
// This file demonstrates how to use the ApiService methods in your components

import { Component, OnInit } from '@angular/core';
import { ApiService, ProductQueryParams } from './api.service';
import { Product } from './product-list/product.model';

// ============================================
// Example 1: Fetch Products with Pagination
// ============================================
export class ProductListExampleComponent implements OnInit {
  products: Product[] = [];
  isLoading = false;
  currentPage = 1;
  pageSize = 10;

  constructor(private apiService: ApiService) { }

  ngOnInit(): void {
    this.fetchProducts();
  }

  fetchProducts(page: number = 1): void {
    this.isLoading = true;

    const params: ProductQueryParams = {
      page: page,
      pageSize: this.pageSize
    };

    this.apiService.getProducts(params).subscribe({
      next: (response) => {
        this.products = response.data;
        this.currentPage = response.page;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching products:', error);
        this.isLoading = false;
      }
    });
  }

  // Filter by category
  filterByCategory(category: string): void {
    this.isLoading = true;

    const params: ProductQueryParams = {
      category: category,
      page: 1,
      pageSize: this.pageSize
    };

    this.apiService.getProducts(params).subscribe({
      next: (response) => {
        this.products = response.data;
        this.currentPage = 1;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error filtering products:', error);
        this.isLoading = false;
      }
    });
  }

  // Pagination
  goToPage(page: number): void {
    this.fetchProducts(page);
  }
}

// ============================================
// Example 2: Add New Product
// ============================================
export class AddProductExampleComponent {
  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private apiService: ApiService) { }

  addNewProduct(): void {
    const newProduct: Partial<Product> = {
      name: 'Wireless Mouse',
      sku: 'MOUSE-001',
      category: 'Accessories',
      price: 29.99,
      stock_quantity: 100
    };

    this.isLoading = true;
    this.errorMessage = null;

    this.apiService.addProduct(newProduct).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = `Product "${response.data?.name}" created successfully!`;
          console.log('Created product:', response.data);
        }
      },
      error: (error) => {
        this.isLoading = false;
        if (error.error?.errors) {
          // Handle validation errors
          const errorMessages = Object.entries(error.error.errors)
            .map(([field, messages]: [string, any]) => `${field}: ${messages.join(', ')}`)
            .join('\n');
          this.errorMessage = errorMessages;
        } else {
          this.errorMessage = error.error?.message || 'Failed to add product';
        }
      }
    });
  }
}

// ============================================
// Example 3: Get Low Stock Products
// ============================================
export class LowStockAlertComponent implements OnInit {
  lowStockProducts: Product[] = [];
  isLoading = false;

  constructor(private apiService: ApiService) { }

  ngOnInit(): void {
    this.checkLowStock();
  }

  checkLowStock(): void {
    this.isLoading = true;

    this.apiService.getLowStockProducts().subscribe({
      next: (products) => {
        this.lowStockProducts = products;
        this.isLoading = false;

        // Alert if there are low stock items
        if (products.length > 0) {
          console.warn(`Alert: ${products.length} products have low stock!`);
        }
      },
      error: (error) => {
        console.error('Error fetching low stock products:', error);
        this.isLoading = false;
      }
    });
  }

  // Refresh low stock data periodically (every 5 minutes)
  startAutoRefresh(): void {
    setInterval(() => {
      this.checkLowStock();
    }, 5 * 60 * 1000); // 5 minutes
  }
}

// ============================================
// Example 4: Manage Product (View/Edit/Delete)
// ============================================
export class ProductDetailExampleComponent implements OnInit {
  product: Product | null = null;
  isLoading = false;
  productId: string = 'uuid-123'; // From route params

  constructor(private apiService: ApiService) { }

  ngOnInit(): void {
    this.loadProduct();
  }

  loadProduct(): void {
    this.isLoading = true;

    this.apiService.getProductById(this.productId).subscribe({
      next: (product) => {
        this.product = product;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading product:', error);
        this.isLoading = false;
      }
    });
  }

  updateProduct(updatedData: Partial<Product>): void {
    this.isLoading = true;

    this.apiService.updateProduct(this.productId, updatedData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.product = response.data || null;
          console.log('Product updated successfully');
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error updating product:', error);
      }
    });
  }

  deleteProduct(): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.isLoading = true;

      this.apiService.deleteProduct(this.productId).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success) {
            console.log('Product deleted successfully');
            // Navigate back to product list
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error deleting product:', error);
        }
      });
    }
  }
}

// ============================================
// Example 5: Advanced - Multiple API Calls
// ============================================
import { forkJoin } from 'rxjs';

export class DashboardExampleComponent implements OnInit {
  allProducts: Product[] = [];
  lowStockProducts: Product[] = [];
  isLoading = false;

  constructor(private apiService: ApiService) { }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  // Load multiple data sources in parallel
  loadDashboardData(): void {
    this.isLoading = true;

    forkJoin([
      this.apiService.getProducts({ pageSize: 100 }),
      this.apiService.getLowStockProducts()
    ]).subscribe({
      next: ([productsResponse, lowStockProducts]) => {
        this.allProducts = productsResponse.data;
        this.lowStockProducts = lowStockProducts;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading dashboard:', error);
        this.isLoading = false;
      }
    });
  }
}

// ============================================
// Example 6: Using RxJS Operators
// ============================================
import { map, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

export class AdvancedExampleComponent {
  constructor(private apiService: ApiService) { }

  // Filter and transform products
  getElectronicsProducts(): void {
    this.apiService.getProducts({ category: 'Electronics' })
      .pipe(
        map(response => response.data),
        map(products => products.filter(p => p.price < 500)), // Only < $500
        map(products => products.sort((a, b) => a.price - b.price)) // Sort by price
      )
      .subscribe(filteredProducts => {
        console.log('Affordable Electronics:', filteredProducts);
      });
  }

  // Chain API calls
  checkAndUpdateStock(productId: string): void {
    this.apiService.getProductById(productId)
      .pipe(
        switchMap(product => {
          // If low stock, update it
          if (product.stock_quantity < 10) {
            return this.apiService.updateProduct(productId, {
              stock_quantity: 100
            });
          }
          return of(null);
        }),
        catchError(error => {
          console.error('Error in chain:', error);
          return of(null);
        })
      )
      .subscribe(result => {
        console.log('Stock check complete');
      });
  }
}
