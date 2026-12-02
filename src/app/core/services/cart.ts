import { Injectable, signal, computed, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CartItem } from '../models/cart-item';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly VENDOR_PHONE = '51991034053';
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
    try {
      const saved = localStorage.getItem('booster_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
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

  sendOrderToWhatsApp(customerName: string, customerEmail?: string) {
    if (!this.isBrowser || this.items().length === 0) return;

    const lines = this.items().map((item, index) => {
      const unitPrice = item.product.price.toFixed(2);
      const subtotal = (item.product.price * item.quantity).toFixed(2);
      return `${index + 1}. ${item.product.name} | Cant: ${item.quantity} | S/. ${unitPrice} c/u -> S/. ${subtotal}`;
    });

    const totalUnits = this.totalItems();
    const total = this.totalAmount().toFixed(2);
    const client = customerName || 'Invitado';
    const contactLine = customerEmail ? `*Contacto:* ${customerEmail}` : null;

    const message = [
      '*NUEVO PEDIDO - BOOSTER SNACK*',
      '',
      `*Cliente:* ${client}`,
      ...(contactLine ? [contactLine] : []),
      `*Unidades:* ${totalUnits}`,
      '',
      '*Detalle:*',
      ...lines,
      '',
      `*TOTAL A PAGAR: S/. ${total}*`,
      '',
      'Por favor, confírmame disponibilidad y métodos de pago. ¡Gracias!'
    ].join('\n');

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${this.VENDOR_PHONE}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  }

}