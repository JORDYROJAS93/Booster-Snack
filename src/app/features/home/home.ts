import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProductService } from '../../core/services/product';
import { CartService } from '../../core/services/cart';
import { Product } from '../../core/models/product';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  private productService = inject(ProductService);
  cartService = inject(CartService);

  readonly defaultProductImage = 'images/logo/BoosterSnack.png';

  private allProducts = toSignal(this.productService.getProducts$(), { initialValue: [] });

  featuredProducts = computed<Product[]>(() => this.allProducts().slice(0, 3));

  categories = computed<string[]>(() => {
    const fromProducts = this.allProducts()
      .map((p) => p.category?.trim())
      .filter((c): c is string => Boolean(c));

    return Array.from(new Set(['Perros', 'Gatos', 'Snacks', ...fromProducts]));
  });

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
}