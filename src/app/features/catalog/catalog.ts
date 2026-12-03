import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { CartService } from '../../core/services/cart';
import { ProductService } from '../../core/services/product';
import { Product } from '../../core/models/product';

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

  readonly defaultProductImage = 'images/logo/BoosterSnack.png';

  searchTerm = signal('');
  selectedCategory = signal('Todas');
  sortBy = signal('');
  customCategories = signal<string[]>([]);
  selectedProduct = signal<Product | null>(null);

  currentPage = signal(1);
  itemsPerPage = signal(6);

  allProducts = toSignal(this.productService.getProducts$(), { initialValue: [] });

  categories = computed(() => {
    const fromProducts = this.allProducts()
      .map((p) => p.category?.trim())
      .filter((c): c is string => Boolean(c));

    const unique = Array.from(new Set([...this.customCategories(), ...fromProducts]));
    return ['Todas', ...unique];
  });

  filteredProducts = computed(() => {
    let result = this.allProducts().filter((p) => {
      const matchesName = p.name.toLowerCase().includes(this.searchTerm().toLowerCase());
      const matchesCat =
        this.selectedCategory() === 'Todas' || p.category === this.selectedCategory();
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

  openProductDetail(product: Product): void {
    this.selectedProduct.set(product);
  }

  closeProductDetail(): void {
    this.selectedProduct.set(null);
  }

  addCategory(rawName: string): string | null {
    const clean = rawName.trim();
    if (!clean) return null;

    const exists = this.categories().some(
      (c) => c.toLowerCase() === clean.toLowerCase()
    );
    if (!exists) {
      this.customCategories.update((prev) => [...prev, clean]);
    }
    this.selectedCategory.set(clean);
    this.onFilterChange();
    return clean;
  }

  getProductImage(imageUrl?: string | null): string {
    const trimmed = imageUrl?.trim();
    return trimmed ? trimmed : this.defaultProductImage;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && !img.src.endsWith('/' + this.defaultProductImage)) {
      img.src = this.defaultProductImage;
    }
  }

  onFilterChange() {
    this.currentPage.set(1);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }
}