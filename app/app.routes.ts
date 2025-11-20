import { Routes } from '@angular/router';
import { CatalogoComponent } from './pages/catalogo/catalogo.component';
import { AuthComponent } from './auth/auth';
import { PagoComponent } from './pago/pago';

export const routes: Routes = [
    { path: '', pathMatch: 'full', redirectTo: 'catalogo' },
    { path: 'catalogo', component: CatalogoComponent },
    { path: 'auth', component: AuthComponent },
    { path: 'pago', component: PagoComponent },
    { path: '**', redirectTo: 'catalogo' },
];
