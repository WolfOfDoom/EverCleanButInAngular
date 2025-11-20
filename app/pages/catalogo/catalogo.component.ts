import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductsService } from '../../services/products.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product';
import { EverUser } from '../../models/user';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';


@Component({
    selector: 'app-catalogo',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './catalogo.component.html',
    styleUrls: ['./catalogo.component.css']
})
export class CatalogoComponent implements OnInit {
    productos: Product[] = [];
    filtrados: Product[] = [];

    carrito: Product[] = [];
    total = 0;

    busqueda = '';
    precioMax: number | null = null;

    currentUser: EverUser | null = null;
    isAdmin = false;

    toastText = '';
    showToast = false;

    // Campos del panel admin
    newNombre = '';
    newPrecio: number | null = null;
    newImg = '';


    constructor(
        private productsService: ProductsService,
        private cartService: CartService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.productos = this.productsService.getAll();
        this.filtrados = [...this.productos];

        this.carrito = this.cartService.getCart();
        this.total = this.cartService.getTotal();

        this.authService.currentUser$.subscribe(u => {
            this.currentUser = u;
            this.isAdmin = !!u && u.role === 'admin';
        });
    }

    // ===== ADMIN: agregar producto =====
    agregarProductoAdmin() {
        if (!this.isAdmin) {
            this.mostrarToast('Solo un ADMIN puede agregar productos');
            return;
        }

        const nombre = this.newNombre.trim();
        const precio = Number(this.newPrecio);
        const img = (this.newImg || '').trim();

        if (!nombre || !(precio > 0)) {
            this.mostrarToast('Ingresa un nombre y un precio válido');
            return;
        }

        this.productsService.add({
            nombre,
            precio,
            img: img || 'https://images.unsplash.com/photo-1593032457869-9f2c72b6a7d7?auto=format&w=800'
        });

        // Recargar lista y respetar filtros
        this.productos = this.productsService.getAll();
        this.filtrar();

        // Limpiar campos
        this.newNombre = '';
        this.newPrecio = null;
        this.newImg = '';

        this.mostrarToast('Producto agregado ✔️');
    }

    // ===== ADMIN: editar producto =====
    editarProducto(p: Product) {
        if (!this.isAdmin) {
            this.mostrarToast('Solo un ADMIN puede editar productos');
            return;
        }

        const nuevoNombre = prompt('Nuevo nombre:', p.nombre);
        if (nuevoNombre === null) return;

        const nuevoPrecioStr = prompt('Nuevo precio:', String(p.precio));
        if (nuevoPrecioStr === null) return;

        const nuevoPrecio = Number(nuevoPrecioStr);
        if (!(nuevoPrecio > 0)) {
            alert('Precio inválido.');
            return;
        }

        const nuevaImg = prompt('Nueva URL de imagen:', p.img) ?? p.img;

        const actualizado: Product = {
            ...p,
            nombre: nuevoNombre.trim() || p.nombre,
            precio: nuevoPrecio,
            img: nuevaImg.trim() || p.img
        };

        this.productsService.update(actualizado);

        this.productos = this.productsService.getAll();
        this.filtrar();
        this.mostrarToast('Producto actualizado ✔️');
    }

    // ===== ADMIN: eliminar producto =====
    eliminarProductoAdmin(id: number) {
        if (!this.isAdmin) {
            this.mostrarToast('Solo un ADMIN puede eliminar productos');
            return;
        }

        if (!confirm('¿Eliminar este producto?')) return;

        this.productsService.remove(id);
        this.productos = this.productsService.getAll();
        this.filtrar();
        this.mostrarToast('Producto eliminado ✔️');
    }


    filtrar() {
        const txt = this.busqueda.toLowerCase();
        const max = this.precioMax ?? 0;

        this.filtrados = this.productos.filter(p => {
            const coincide = p.nombre.toLowerCase().includes(txt);
            const dentro = max > 0 ? p.precio <= max : true;
            return coincide && dentro;
        });
    }

    agregarAlCarrito(p: Product) {
        this.cartService.add(p);
        this.carrito = this.cartService.getCart();
        this.total = this.cartService.getTotal();
        this.mostrarToast(`✅ ${p.nombre} añadido al carrito`);
    }

    eliminarItem(index: number) {
        const removed = this.carrito[index];
        this.cartService.removeIndex(index);
        this.carrito = this.cartService.getCart();
        this.total = this.cartService.getTotal();

        this.mostrarToast(`❌ ${removed.nombre} eliminado del carrito`);
    }

    vaciarCarrito() {
        this.cartService.clear();
        this.carrito = [];
        this.total = 0;
        this.mostrarToast('🧹 Carrito vaciado');
    }

    logout() {
        this.authService.logout();
        this.currentUser = null;
        this.isAdmin = false;
        this.mostrarToast('Sesión cerrada.');
    }

    private mostrarToast(text: string) {
        this.toastText = text;
        this.showToast = true;
        setTimeout(() => this.showToast = false, 1800);
    }
}
