import { Routes } from '@angular/router';
import { Home } from './features/home/home';
import { About } from './features/about/about';
import { CatalogComponent } from './features/catalog/catalog';
import { Contact } from './features/contact/contact';
import { adminGuard } from './core/guards/admin-guard';
import { Admin } from './features/admin/admin';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: Home },
  { path: 'nosotros', component: About },
  { path: 'productos', component: CatalogComponent },
  { path: 'contacto', component: Contact },
  { path: 'admin', component: Admin, canActivate: [adminGuard] },
  { path: '**', redirectTo: 'inicio' }
];