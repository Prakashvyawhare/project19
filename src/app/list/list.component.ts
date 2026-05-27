import { AfterViewInit, Component, inject, OnInit, ViewChild, OnDestroy, Pipe } from '@angular/core';
import { MatTableModule, MatTable } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { ListDataSource, ListItem } from './list-datasource';
import { ApiService, ProductQueryParams } from '../api.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss',
  imports: [MatTableModule, MatPaginatorModule, MatSortModule]
})
export class ListComponent implements OnInit, AfterViewInit, OnDestroy {
  api = inject(ApiService);
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatTable) table!: MatTable<ListItem>;
  dataSource = new ListDataSource();

  isLoading = false;
  totalProducts = 0;
  private destroy$ = new Subject<void>();

  /** Columns displayed in the table. Columns IDs can be added, removed, or reordered. */
  displayedColumns = ['id', 'name', 'sku', 'category', 'price', 'stock_quantity'];

  ngOnInit(): void {
    this.getProductList();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
    this.table.dataSource = this.dataSource;

    // Listen to paginator changes and reload data
    this.paginator.page
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.getProductList();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getProductList(): void {
    this.isLoading = true;

    const queryParams: ProductQueryParams = {
      page: this.paginator?.pageIndex ? this.paginator.pageIndex + 1 : 1,
      pageSize: this.paginator?.pageSize || 10
    };

    this.api.getProducts(queryParams)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
  console.log('response:', response);  // check structure

  const dataR: any[] = response.data?.data || response.data || [];
  const total: number = response.data?.total || response.total || 0;

  const listItems: any[] = dataR.map((product: any) => ({
    id: product.id,
    name: product.name,
    sku: product.sku,
    category: product.category,
    price: product.price,
    stock_quantity: product.stock_quantity,
    created_at: product.created_at
  }));

  this.dataSource.data = listItems;
  this.totalProducts = total;

  if (this.paginator) {
    this.paginator.length = total;
  }

  this.isLoading = false;
},
        error: (error) => {
          console.error('Error loading products:', error);
          this.isLoading = false;
        }
      });
  }
}
