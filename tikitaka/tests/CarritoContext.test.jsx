import { describe, it, expect } from 'vitest';
import { cambiarCantidad } from '../src/context/CarritoContext';
import { correoValido, cantidadValida, esAdmin } from '../src/utils/validators';

const producto = { id: 1, titulo: 'Balón', precio: 1000, stock: 2 };

describe('Lógica del carrito', () => {
    it('actualiza la cantidad de un producto', () => {
        const items = [{ ...producto, cantidad: 1 }];
        expect(cambiarCantidad(items, producto, 2)[0].cantidad).toBe(2);
    });

    it('no permite superar el stock', () => {
        expect(cambiarCantidad([], producto, 3)).toEqual([]);
    });

    it('no permite cantidades decimales', () => {
        expect(cantidadValida(1.5, 2)).toBe(false);
    });
});

describe('Validaciones básicas', () => {
    it('acepta un correo válido', () => {
        expect(correoValido('cliente@example.com')).toBe(true);
    });

    it('rechaza un correo incorrecto', () => {
        expect(correoValido('correo')).toBe(false);
    });

    it('reconoce el rol administrador', () => {
        expect(esAdmin({ rol: 'admin' })).toBe(true);
        expect(esAdmin({ rol: 'cliente' })).toBe(false);
    });
});
