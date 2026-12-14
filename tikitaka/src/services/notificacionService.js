import { api, datos, recurso } from './api';
const cliente = api(import.meta.env.VITE_NOTIFICACIONES_URL || 'http://localhost:8085');
export const notificaciones = recurso(cliente, '/api/notificaciones');
export const misNotificaciones = () => datos(cliente.get('/api/notificaciones/mis-notificaciones'));
export const marcarLeida = id => datos(cliente.patch(`/api/notificaciones/${id}/leida`));
