import { describe, it, expect } from 'vitest';
import { precioConOferta } from '../src/utils/precios';
import { formatCurrency } from '../src/utils/formatCurrency';

describe('Precios de la tienda', () => {
    it('aplica la mayor oferta vigente del producto', () => {
        const producto = { id: 1, precio: 10000 };
        const ofertas = [
            { productoId: 1, descuentoPorcentaje: 10 },
            { productoId: 1, descuentoPorcentaje: 20 },
            { productoId: 2, descuentoPorcentaje: 50 }
        ];
        expect(precioConOferta(producto, ofertas)).toBe(8000);
    });

    it('mantiene el precio cuando no hay oferta', () => {
        expect(precioConOferta({ id: 1, precio: 10000 }, [])).toBe(10000);
    });

    it('formatea el precio en pesos chilenos', () => {
        expect(formatCurrency(10000)).toContain('10.000');
    });
});
