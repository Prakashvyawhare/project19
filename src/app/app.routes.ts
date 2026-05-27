import { Routes } from '@angular/router';
import { AddEditProductComponent } from './add-edit-product/add-edit-product.component';

export const routes: Routes = [
{  path: '',
  redirectTo: 'products',
  pathMatch: 'full'
},
    {
    path: 'products',
    loadComponent: () => import('./list/list.component').then(m => m.ListComponent)
  },
  {
    path:'product-detail',
    loadComponent: () => import('./add-edit-product/add-edit-product.component').then(m => m.AddEditProductComponent)
    }
];
