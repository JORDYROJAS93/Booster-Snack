import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { CartService } from '../../core/services/cart';
import { ProductService } from '../../core/services/product';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css'
})
export class CatalogComponent {
  cartService = inject(CartService);
  private productService = inject(ProductService);

  searchTerm = signal('');
  selectedCategory = signal('Todas');
  sortBy = signal('');

  currentPage = signal(1);
  itemsPerPage = signal(6);

  allProducts = toSignal(this.productService.getProducts$(), { initialValue: [] });

  filteredProducts = computed(() => {
    let result = this.allProducts().filter((p) => {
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

  totalPages = computed(() =>
    Math.ceil(this.filteredProducts().length / this.itemsPerPage()) || 1
  );

  paginatedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage();
    return this.filteredProducts().slice(start, start + this.itemsPerPage());
  });

  onFilterChange() {
    this.currentPage.set(1);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }
}