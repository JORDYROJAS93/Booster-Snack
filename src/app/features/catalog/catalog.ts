import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product } from '../../core/models/product';
import { CartService } from '../../core/services/cart';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css'
})
export class CatalogComponent {
  cartService = inject(CartService);

  // Filtros reactivos
  searchTerm = signal('');
  selectedCategory = signal('Todas');
  sortBy = signal('');

  // Paginación
  currentPage = signal(1);
  itemsPerPage = signal(6);

  // Datos iniciales (luego se conectan directamente a Firestore con collectionData)
  allProducts = signal<Product[]>([
    { id: '1', name: 'Alimento Seco para Cachorros Razas Pequeñas', price: 28.99, category: 'Perros', description: 'Nutrición balanceada.', imageUrl: 'assets/canbo-cachorro.png', stock: 10 },
    { id: '2', name: 'Alimento Seco para Perros Adultos Razas Grandes', price: 45.75, category: 'Perros', description: 'Proteína de alta calidad.', imageUrl: 'assets/dog-chow.png', stock: 8 },
    { id: '3', name: 'Alimento Húmedo para Gatos Adultos Sabor Pollo (Pouch)', price: 1.50, category: 'Gatos', description: 'Trozos en salsa.', imageUrl: 'assets/ricocat-pouch.png', stock: 25 },
    { id: '4', name: 'Alimento Húmedo para Gatos Senior Sabor Salmón (Lata)', price: 2.20, category: 'Gatos', description: 'Cuidado renal y articular.', imageUrl: 'assets/canbo-lata.png', stock: 15 },
    { id: '5', name: 'Snacks Dentales para Perros Medianos', price: 9.50, category: 'Snacks', description: 'Limpieza dental diaria.', imageUrl: 'assets/snack-dental.png', stock: 12 },
    { id: '6', name: 'Malt Suave para Gatos (Pasta)', price: 6.80, category: 'Gatos', description: 'Control de bolas de pelo.', imageUrl: 'assets/malt-gatos.png', stock: 9 },
    { id: '7', name: 'Galletas Naturales de Avena y Manzana', price: 12.00, category: 'Snacks', description: 'Horneadas sin conservantes.', imageUrl: 'assets/galletas.png', stock: 20 }
  ]);

  // 1. Filtrado y Ordenamiento
  filteredProducts = computed(() => {
    let result = this.allProducts().filter(p => {
      const matchesName = p.name.toLowerCase().includes(this.searchTerm().toLowerCase());
      const matchesCat = this.selectedCategory() === 'Todas' || p.category === this.selectedCategory();
      return matchesName && matchesCat;
    });

    if (this.sortBy() === 'price-asc') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (this.sortBy() === 'price-desc') {
      result = [...result].sort((a, b) => b.price - a.price);
    }
    return result;
  });

  // 2. Cálculo de páginas totales
  totalPages = computed(() => 
    Math.ceil(this.filteredProducts().length / this.itemsPerPage()) || 1
  );

  // 3. Productos visibles en la página actual
  paginatedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage();
    return this.filteredProducts().slice(start, start + this.itemsPerPage());
  });

  onFilterChange() {
    this.currentPage.set(1); // Reinicia a la página 1 al filtrar
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }
}