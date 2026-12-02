import { Component, computed, inject, signal } from '@angular/core';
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

  private readonly defaultCategories = ['Perros', 'Gatos', 'Snacks'];
  customCategories = signal<string[]>([]);

  products = toSignal(this.productService.getProducts$(), { initialValue: [] });

  availableCategories = computed(() => {
    const fromProducts = this.products()
      .map((p) => p.category?.trim())
      .filter((c): c is string => Boolean(c));

    return Array.from(
      new Set([...this.defaultCategories, ...this.customCategories(), ...fromProducts])
    );
  });

  // Control del modal y edición
  isModalOpen = signal(false);
  editingId = signal<string | null>(null);

  // Campos del formulario dentro del modal
  name = signal('');
  price = signal<number | null>(null);
  category = signal('Perros');
  newCategoryName = signal('');
  showNewCategoryInput = signal(false);
  description = signal('');
  imageUrl = signal('');
  stock = signal<number>(10);

  // Estado de guardado y actualización rápida de stock
  saving = signal(false);
  updatingStockId = signal<string | null>(null);
  statusMessage = signal('');

  openCreateModal() {
    this.editingId.set(null);
    this.resetForm();
    this.statusMessage.set('');
    this.isModalOpen.set(true);
  }

  openEditModal(product: Product) {
    this.editingId.set(product.id);
    this.name.set(product.name);
    this.price.set(product.price);
    this.category.set(product.category || 'Perros');
    this.description.set(product.description ?? '');
    this.imageUrl.set(product.imageUrl ?? '');
    this.stock.set(product.stock ?? 0);
    this.newCategoryName.set('');
    this.showNewCategoryInput.set(false);
    this.statusMessage.set('');
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.editingId.set(null);
    this.resetForm();
  }

  private resetForm() {
    this.name.set('');
    this.price.set(null);
    this.category.set('Perros');
    this.newCategoryName.set('');
    this.showNewCategoryInput.set(false);
    this.description.set('');
    this.imageUrl.set('');
    this.stock.set(10);
  }

  addCategory() {
    const clean = this.newCategoryName().trim();
    if (!clean) {
      this.statusMessage.set('Escribe un nombre para la nueva categoría.');
      return;
    }

    const existing = this.availableCategories().find(
      (c) => c.toLowerCase() === clean.toLowerCase()
    );
    const chosen = existing ?? clean;

    if (!existing) {
      this.customCategories.update((list) => [...list, clean]);
    }

    this.category.set(chosen);
    this.newCategoryName.set('');
    this.showNewCategoryInput.set(false);
    this.statusMessage.set(`Categoría "${chosen}" seleccionada.`);
  }

  removeCustomCategory(catToRemove: string) {
    this.customCategories.update((list) =>
      list.filter((c) => c.toLowerCase() !== catToRemove.toLowerCase())
    );

    if (this.category().toLowerCase() === catToRemove.toLowerCase()) {
      const fallback = this.availableCategories()[0] ?? 'Perros';
      this.category.set(fallback);
    }
  }

  async onSaveProduct() {
    const cleanName = this.name().trim();
    const cleanCategory = this.category().trim() || 'Perros';

    if (!cleanName || this.price() === null || this.price()! <= 0) {
      this.statusMessage.set('Completa al menos el nombre y un precio válido.');
      return;
    }

    this.saving.set(true);
    this.statusMessage.set('');

    const payload: Omit<Product, 'id'> = {
      name: cleanName,
      price: Number(this.price()),
      category: cleanCategory,
      description: this.description().trim() || 'Snack natural para mascotas.',
      imageUrl: this.imageUrl().trim() || 'images/logo/BoosterSnack.png',
      stock: Math.max(0, Number(this.stock()) || 0)
    };

    try {
      const currentId = this.editingId();
      if (currentId) {
        await this.productService.updateProduct(currentId, payload);
        this.statusMessage.set('Producto actualizado correctamente.');
      } else {
        await this.productService.addProduct(payload);
        this.statusMessage.set('Producto agregado correctamente.');
      }
      this.closeModal();
    } catch (err) {
      console.error(err);
      this.statusMessage.set('No se pudo guardar el producto. Verifica tu sesión de admin y las reglas.');
    } finally {
      this.saving.set(false);
    }
  }

  async adjustStock(product: Product, delta: number) {
    const currentStock = product.stock ?? 0;
    const nextStock = Math.max(0, currentStock + delta);
    if (nextStock === currentStock) return;

    this.updatingStockId.set(product.id);
    try {
      await this.productService.updateProduct(product.id, { stock: nextStock });
      this.statusMessage.set(`Stock de "${product.name}" actualizado a ${nextStock}.`);
    } catch (err) {
      console.error(err);
      this.statusMessage.set('No se pudo actualizar el stock.');
    } finally {
      this.updatingStockId.set(null);
    }
  }

  async onDeleteProduct(id: string) {
    try {
      await this.productService.deleteProduct(id);
      if (this.editingId() === id) {
        this.closeModal();
      }
      this.statusMessage.set('Producto eliminado.');
    } catch (err) {
      console.error(err);
      this.statusMessage.set('No se pudo eliminar el producto.');
    }
  }
}