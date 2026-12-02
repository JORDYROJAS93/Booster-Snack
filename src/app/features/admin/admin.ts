import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProductService } from '../../core/services/product';
import { Product } from '../../core/models/product';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin {
  private productService = inject(ProductService);

  products = toSignal(this.productService.getProducts$(), { initialValue: [] });

  editingId = signal<string | null>(null);
  name = signal('');
  price = signal<number | null>(null);
  category = signal('Perros');
  description = signal('');
  imageUrl = signal('');
  stock = signal<number>(10);

  saving = signal(false);
  statusMessage = signal('');

  startEdit(product: Product) {
    this.editingId.set(product.id);
    this.name.set(product.name);
    this.price.set(product.price);
    this.category.set(product.category);
    this.description.set(product.description ?? '');
    this.imageUrl.set(product.imageUrl ?? '');
    this.stock.set(product.stock ?? 0);
    this.statusMessage.set(`Editando: ${product.name}`);
  }

  cancelEdit() {
    this.editingId.set(null);
    this.resetForm();
    this.statusMessage.set('');
  }

  private resetForm() {
    this.name.set('');
    this.price.set(null);
    this.category.set('Perros');
    this.description.set('');
    this.imageUrl.set('');
    this.stock.set(10);
  }

  async onSaveProduct() {
    if (!this.name().trim() || this.price() === null || this.price()! <= 0) {
      this.statusMessage.set('Completa al menos el nombre y un precio válido.');
      return;
    }

    this.saving.set(true);
    this.statusMessage.set('');

    const payload: Omit<Product, 'id'> = {
      name: this.name().trim(),
      price: Number(this.price()),
      category: this.category(),
      description: this.description().trim() || 'Snack natural para mascotas.',
      imageUrl: this.imageUrl().trim() || 'images/productos/placeholder.png',
      stock: Number(this.stock()) || 0
    };

    try {
      const currentId = this.editingId();
      if (currentId) {
        await this.productService.updateProduct(currentId, payload);
        this.editingId.set(null);
        this.statusMessage.set('Producto actualizado correctamente en Firestore.');
      } else {
        await this.productService.addProduct(payload);
        this.statusMessage.set('Producto agregado correctamente a Firestore.');
      }
      this.resetForm();
    } catch (err) {
      console.error(err);
      this.statusMessage.set('No se pudo guardar el producto. Verifica tu sesión de admin y las reglas.');
    } finally {
      this.saving.set(false);
    }
  }

  async onDeleteProduct(id: string) {
    try {
      await this.productService.deleteProduct(id);
      if (this.editingId() === id) {
        this.cancelEdit();
      }
      this.statusMessage.set('Producto eliminado.');
    } catch (err) {
      console.error(err);
      this.statusMessage.set('No se pudo eliminar el producto.');
    }
  }
}