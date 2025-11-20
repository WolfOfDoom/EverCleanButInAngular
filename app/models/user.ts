export interface EverUser {
    email: string;
    password: string;
    role: 'admin' | 'usuario';
    name: string;
}
