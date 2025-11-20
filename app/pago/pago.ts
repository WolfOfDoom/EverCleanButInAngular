import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../services/cart.service';
import { AuthService, EverUser } from '../services/auth.service';
import { Product } from '../models/product';

@Component({
  selector: 'app-pago',
  standalone: true,
  templateUrl: './pago.html',
  styleUrl: './pago.css',
  imports: [CommonModule, RouterModule, FormsModule],
})
export class PagoComponent implements OnInit {
  items: Product[] = [];
  subtotal = 0;
  envio = 'estandar';
  costoEnvio = 79;
  total = 0;
  usuario: EverUser | null = null;
  mensaje = '';

  ticket = '';
  mostrarTicket = false;   // ⬅️ NUEVO

  constructor(
    private cart: CartService,
    private auth: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.items = this.cart.getCart();
    this.subtotal = this.cart.getTotal();
    this.usuario = this.auth.getCurrentSync();
    this.calcularTotal();
  }

  cambioEnvio(tipo: string) {
    this.envio = tipo;

    if (tipo === 'express') this.costoEnvio = 149;
    else if (tipo === 'tienda') this.costoEnvio = 0;
    else this.costoEnvio = 79;

    this.calcularTotal();
  }

  calcularTotal() {
    this.total = this.subtotal + this.costoEnvio;
  }

  private generarTicket() {
    const nombreCliente = this.usuario?.name || this.usuario?.email || 'Invitado';

    const fechaStr = new Date().toLocaleString('es-MX');

    const envioLabel =
      this.envio === 'express'
        ? 'Express'
        : this.envio === 'tienda'
          ? 'Recoger en tienda'
          : 'Estándar';

    const lineas: string[] = [];

    lineas.push('================================');
    lineas.push('        EVERCLEAN TICKET        ');
    lineas.push('================================');
    lineas.push(`Cliente : ${nombreCliente}`);
    lineas.push(`Fecha   : ${fechaStr}`);
    lineas.push('--------------------------------');
    lineas.push('Artículos:');

    if (!this.items.length) {
      lineas.push('  (sin artículos)');
    } else {
      this.items.forEach((p, idx) => {
        lineas.push(`  ${idx + 1}. ${p.nombre}  $${p.precio}`);
      });
    }

    lineas.push('--------------------------------');
    lineas.push(`Subtotal : $${this.subtotal}`);
    lineas.push(`Envío    : $${this.costoEnvio} (${envioLabel})`);
    lineas.push('--------------------------------');
    lineas.push(`TOTAL    : $${this.total}`);
    lineas.push('================================');
    lineas.push('   Gracias por tu compra :)     ');
    lineas.push('================================');

    this.ticket = lineas.join('\n');
  }

  pagar() {
    if (!this.items.length) {
      this.mensaje = 'No hay artículos en el carrito.';
      return;
    }

    // Genera ticket cuando se paga
    this.generarTicket();
    this.mostrarTicket = true;     // ⬅️ MOSTRAR TICKET SOLO DESPUÉS DEL PAGO

    alert('Pago realizado con éxito');
    this.mensaje = 'Tu pago fue procesado correctamente.';

    this.cart.clear();
  }
}
