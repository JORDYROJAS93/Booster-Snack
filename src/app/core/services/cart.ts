import { Injectable, signal, computed, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CartItem } from '../models/cart-item';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly VENDOR_PHONE = '51999999999';
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  items = signal<CartItem[]>(this.loadFromStorage());
  isOpen = signal<boolean>(false);

  totalItems = computed(() =>
    this.items().reduce((acc, item) => acc + item.quantity, 0)
  );

  totalAmount = computed(() =>
    this.items().reduce((acc, item) => acc + item.product.price * item.quantity, 0)
  );

  constructor() {
    effect(() => {
      if (this.isBrowser) {
        localStorage.setItem('booster_cart', JSON.stringify(this.items()));
      }
    });
  }

  private loadFromStorage(): CartItem[] {
    if (!this.isBrowser) {
      return [];
    }
    const saved = localStorage.getItem('booster_cart');
    return saved ? JSON.parse(saved) : [];
  }

  addToCart(product: Product) {
    this.items.update((current) => {
      const existing = current.find((i) => i.product.id === product.id);
      if (existing) {
        return current.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...current, { product, quantity: 1 }];
    });
  }

  updateQuantity(productId: string, delta: number) {
    this.items.update((current) =>
      current.map((item) => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      })
    );
  }

  removeItem(productId: string) {
    this.items.update((current) => current.filter((i) => i.product.id !== productId));
  }

  clearCart() {
    this.items.set([]);
  }

  sendOrderToWhatsApp(customerName: string) {
    if (!this.isBrowser || this.items().length === 0) return;

    let message = `🐾 *NUEVO PEDIDO - BOOSTER SNACK* 🐾\n\n`;
    message += `👤 *Cliente:* ${customerName || 'Invitado'}\n`;
    message += `📋 *Detalle del pedido:*\n`;

    this.items().forEach((item, index) => {
      const subtotal = (item.product.price * item.quantity).toFixed(2);
      message += `${index + 1}. ${item.product.name} (x${item.quantity}) - S/. ${subtotal}\n`;
    });

    message += `\n💰 *TOTAL A PAGAR: S/. ${this.totalAmount().toFixed(2)}*\n\n`;
    message += `Por favor, confírmame la disponibilidad y métodos de pago. ¡Gracias!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${this.VENDOR_PHONE}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  }
}