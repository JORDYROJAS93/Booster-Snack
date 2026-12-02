import { Injectable, computed, signal } from '@angular/core';
import {
  getFirestore,
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { Observable } from 'rxjs';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private db = getFirestore();
  private productsCollection = collection(this.db, 'products');

  private readonly defaultCategories = ['Perros', 'Gatos', 'Snacks'];
  private readonly createdCategories = signal<string[]>([]);

  products = signal<Product[]>([]);

  allCategories = computed(() => {
    const fromProducts = this.products()
      .map((p) => p.category?.trim())
      .filter((c): c is string => Boolean(c));

    return Array.from(
      new Set([...this.defaultCategories, ...this.createdCategories(), ...fromProducts])
    );
  });

  createCategory(name: string): string {
    const clean = name.trim();
    if (!clean) return '';

    const existing = this.allCategories().find(
      (c) => c.toLowerCase() === clean.toLowerCase()
    );
    if (existing) return existing;

    this.createdCategories.update((list) => [...list, clean]);
    return clean;
  }

  getProducts$(): Observable<Product[]> {
    return new Observable<Product[]>((subscriber) => {
      const unsubscribe = onSnapshot(
        this.productsCollection,
        (snapshot) => {
          const list: Product[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
          }));
          this.products.set(list);
          subscriber.next(list);
        },
        (error) => subscriber.error(error)
      );
      return () => unsubscribe();
    });
  }

  addProduct(product: Omit<Product, 'id'>) {
    return addDoc(this.productsCollection, product);
  }

  updateProduct(id: string, product: Partial<Omit<Product, 'id'>>) {
    return updateDoc(doc(this.db, 'products', id), product);
  }

  deleteProduct(id: string) {
    return deleteDoc(doc(this.db, 'products', id));
  }
}