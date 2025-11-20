import { Injectable } from '@angular/core';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class ProductsService {
    private readonly KEY = 'productosEver';

    private productos: Product[] = this.loadProductos();

    private loadProductos(): Product[] {
        const raw = localStorage.getItem(this.KEY);
        if (raw) return JSON.parse(raw);
        // Seed inicial (mismos que en tu index.html)
        const base: Product[] = [
            { id: 1, nombre: 'Oxford Clásico', precio: 899, img: 'https://jeanpierre.com.mx/cdn/shop/products/oxford-clasico-664118.jpg?v=1750170718&width=2000' },
            { id: 2, nombre: 'Sneakers Urbanos', precio: 749, img: 'https://urbanutility.mx/cdn/shop/files/CatalogoEdit2-2025-03-13T141335.311.png?v=1750483404' },
            { id: 3, nombre: 'Botines Negros', precio: 999, img: 'https://cuadra.com.mx/cdn/shop/files/G08VNVN_venado_negro_bota_13_1080x1080.jpg?v=1749773433' },
            { id: 4, nombre: 'Zapatos de Piel', precio: 1099, img: 'https://francis.com.mx/cdn/shop/files/F6H32102_ZANAHORIA_1.jpg?v=1694011235' }
        ];
        localStorage.setItem(this.KEY, JSON.stringify(base));
        return base;
    }

    private save() {
        localStorage.setItem(this.KEY, JSON.stringify(this.productos));
    }

    getAll(): Product[] {
        return [...this.productos];
    }

    add(product: Omit<Product, 'id'>) {
        const nextId = this.productos.length ? Math.max(...this.productos.map(p => p.id)) + 1 : 1;
        this.productos.push({ ...product, id: nextId });
        this.save();
    }

    update(updated: Product) {
        this.productos = this.productos.map(p => p.id === updated.id ? updated : p);
        this.save();
    }

    remove(id: number) {
        this.productos = this.productos.filter(p => p.id !== id);
        this.save();
    }
}
