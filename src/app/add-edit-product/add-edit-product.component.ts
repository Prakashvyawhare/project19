import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Product } from '../product-list/product.model';
import { MaterialModule } from '../material/material.module';
import { ApiService } from '../api.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-add-edit-product',
  imports: [ReactiveFormsModule, CommonModule, MaterialModule],
  templateUrl: './add-edit-product.component.html',
  styleUrl: './add-edit-product.component.scss'
})
export class AddEditProductComponent implements OnInit {
  productForm = new FormGroup({
    id: new FormControl(''),
    name: new FormControl('', [Validators.required, Validators.minLength(3)]),
    sku: new FormControl('', [Validators.required, Validators.pattern(/^[A-Z0-9-]+$/)]),
    category: new FormControl('', Validators.required),
    price: new FormControl('', [Validators.required, Validators.min(0)]),
    stock_quantity: new FormControl('', [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]),
    created_at: new FormControl(new Date().toISOString())
  });

  isLoading = false;
  apiError: string | null = null;

  constructor(
    private apiService: ApiService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    // Initialize form if needed
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.apiError = null;

    const formValue = this.productForm.value;
    const productData: Partial<Product> = {
      name: formValue.name || '',
      sku: formValue.sku || '',
      category: formValue.category || '',
      price: Number(formValue.price) || 0,
      stock_quantity: Number(formValue.stock_quantity) || 0,
      created_at: formValue.created_at || new Date().toISOString()
    };

    this.apiService.addProduct(productData).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Product added successfully!', 'Close', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top'
          });
          this.resetForm();
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        const errorMessage = error.error?.message || 'Failed to add product';
        this.apiError = errorMessage;
        this.snackBar.open(errorMessage, 'Close', {
          duration: 5000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        console.error('Error adding product:', error);
      }
    });
  }

  resetForm(): void {
    this.productForm.reset();
    this.productForm.patchValue({ created_at: new Date().toISOString() });
    this.apiError = null;
  }
}
