import { Injectable } from '@angular/core';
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

  getProducts$(): Observable<Product[]> {
    return new Observable<Product[]>((subscriber) => {
      const unsubscribe = onSnapshot(
        this.productsCollection,
        (snapshot) => {
          const list: Product[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
          }));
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