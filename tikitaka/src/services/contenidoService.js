import { api, datos, recurso } from './api';
const cliente = api(import.meta.env.VITE_CONTENIDO_URL || 'http://localhost:8084');
export const blogs = recurso(cliente, '/api/blogs');
export const categoriasBlog = recurso(cliente, '/api/categorias-blog');
export const contactos = recurso(cliente, '/api/contactos');
export const comentarios = recurso(cliente, '/api/comentarios');
export const comentariosBlog = id => datos(cliente.get(`/api/comentarios/blog/${id}`));
