import { api, datos, recurso } from './api';
const cliente = api(import.meta.env.VITE_IDENTIDAD_URL || 'http://localhost:8081');
export const usuarios = recurso(cliente, '/api/usuarios');
export const login = (correo, clave) => datos(cliente.post('/api/auth/login', { correo, clave }, { sinToken: true }));
export const registro = valor => datos(cliente.post('/api/auth/registro', valor, { sinToken: true }));
export const perfil = () => datos(cliente.get('/api/usuarios/me'));
export const actualizarPerfil = valor => datos(cliente.put('/api/usuarios/me', valor));
export const cambiarClave = valor => datos(cliente.patch('/api/usuarios/me/clave', valor));

export const loginGoogle = credential => datos(cliente.post('/api/auth/google', { credential }, { sinToken: true }));
export const registroGoogle = valor => datos(cliente.post('/api/auth/google/registro', valor, { sinToken: true }));
export const vincularGoogle = valor => datos(cliente.post('/api/auth/google/vincular', valor, { sinRenovar: true }));
