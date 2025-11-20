import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface EverUser {
    email: string;
    password: string;
    role: 'admin' | 'usuario';
    name: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly USERS_KEY = 'usersEver';
    private readonly CURRENT_KEY = 'currentUserEver';

    private _currentUser$ = new BehaviorSubject<EverUser | null>(this.loadCurrent());
    currentUser$ = this._currentUser$.asObservable();

    constructor() {
        // Seeder admin por si no existe
        const users = this.loadUsers();
        if (!users.some(u => u.email === 'admin@everclean.com')) {
            users.push({
                email: 'admin@everclean.com',
                password: 'admin123',
                role: 'admin',
                name: 'Administrador EverClean'
            });
            this.saveUsers(users);
        }
    }

    // ===== Helpers localStorage =====
    private loadUsers(): EverUser[] {
        const raw = localStorage.getItem(this.USERS_KEY);
        return raw ? JSON.parse(raw) : [];
    }

    private saveUsers(users: EverUser[]) {
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    }

    private loadCurrent(): EverUser | null {
        const raw = localStorage.getItem(this.CURRENT_KEY);
        return raw ? JSON.parse(raw) : null;
    }

    private saveCurrent(user: EverUser | null) {
        if (user) {
            localStorage.setItem(this.CURRENT_KEY, JSON.stringify(user));
        } else {
            localStorage.removeItem(this.CURRENT_KEY);
        }
        this._currentUser$.next(user);
    }

    // ===== API pública =====

    /** Registro de usuario nuevo */
    register(user: { name: string; email: string; password: string; role?: 'admin' | 'usuario' }): string | null {
        const users = this.loadUsers();
        const email = user.email.toLowerCase();

        if (users.some(u => u.email === email)) {
            return 'Ese correo ya está registrado.';
        }

        const nuevo: EverUser = {
            email,
            password: user.password,
            name: user.name,
            role: user.role ?? 'usuario'
        };

        users.push(nuevo);
        this.saveUsers(users);
        return null; // null = sin error
    }

    /** Login */
    login(email: string, password: string): string | null {
        const users = this.loadUsers();
        const u = users.find(
            x => x.email === email.toLowerCase() && x.password === password
        );
        if (!u) return 'Credenciales inválidas.';
        this.saveCurrent(u);
        return null;
    }

    /** Logout */
    logout() {
        this.saveCurrent(null);
    }

    /** Obtener usuario actual de forma síncrona */
    getCurrentSync(): EverUser | null {
        return this._currentUser$.value;
    }
}
