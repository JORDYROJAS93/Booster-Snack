import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { CartService } from '../../../core/services/cart';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './cart-drawer.html',
  styleUrl: './cart-drawer.css'
})
export class CartDrawer {
  cartService = inject(CartService);
  authService = inject(AuthService);

  readonly defaultProductImage = 'images/logo/BoosterSnack.png';

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && !img.src.endsWith('/' + this.defaultProductImage)) {
      img.src = this.defaultProductImage;
    }
  }
}