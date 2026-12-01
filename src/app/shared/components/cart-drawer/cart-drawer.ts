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
}