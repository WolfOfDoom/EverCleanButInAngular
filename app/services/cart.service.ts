import { Injectable } from '@angular/core';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class CartService {
    private readonly KEY = 'carritoEver';
    private items: Product[] = this.load();

    private load(): Product[] {
        const raw = localStorage.getItem(this.KEY);
        return raw ? JSON.parse(raw) : [];
    }

    private save() {
        localStorage.setItem(this.KEY, JSON.stringify(this.items));
    }

    getCart(): Product[] {
        return [...this.items];
    }

    getTotal(): number {
        return this.items.reduce((acc, p) => acc + p.precio, 0);
    }

    add(product: Product) {
        this.items.push(product);
        this.save();
    }

    removeIndex(index: number) {
        this.items.splice(index, 1);
        this.save();
    }

    clear() {
        this.items = [];
        this.save();
    }
}
