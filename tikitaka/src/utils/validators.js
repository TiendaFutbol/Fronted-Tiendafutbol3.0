export const correoValido = correo => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
export const cantidadValida = (cantidad, stock) => Number.isInteger(cantidad) && cantidad > 0 && cantidad <= stock;
export const esAdmin = usuario => usuario?.rol?.toLowerCase().replace(/^role_/, '') === 'admin';
