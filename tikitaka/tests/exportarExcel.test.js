import { describe, expect, it } from 'vitest';
import { crearLibroExcelVentas } from '../src/utils/exportarExcel';

const ordenes = [
    {
        id: 10,
        usuarioId: 5,
        nombreEnvio: 'Ana',
        apellidoEnvio: 'Pérez',
        correoEnvio: 'ana@example.com',
        fecha: '2026-11-15T12:00:00Z',
        estado: 'pagada',
        total: 20000,
        items: [
            { ordenId: 10, productoId: 3, cantidad: 2, precioUnitario: 10000 }
        ]
    },
    {
        id: 11,
        usuarioId: 6,
        fecha: '2026-11-16T12:00:00Z',
        estado: 'pendiente',
        total: 8000,
        items: [
            { ordenId: 11, productoId: 4, cantidad: 1, precioUnitario: 8000 }
        ]
    }
];

describe('Exportación de ventas a Excel', () => {
    it('genera hojas de resumen y detalle', () => {
        const libro = crearLibroExcelVentas(ordenes);
        expect(libro.SheetNames).toEqual(['Resumen mensual', 'Detalle de ventas']);
    });

    it('calcula ventas y subtotales con valores numéricos', () => {
        const libro = crearLibroExcelVentas(ordenes, { 3: 'Balón oficial' });
        const resumen = libro.Sheets['Resumen mensual'];
        const detalle = libro.Sheets['Detalle de ventas'];
        expect(resumen.B2.v).toBe(1);
        expect(resumen.D2.v).toBe(20000);
        expect(detalle.G2.v).toBe('Balón oficial');
        expect(detalle.J2.v).toBe(20000);
        expect(detalle.K2.v).toBe(20000);
    });

    it('no suma órdenes pendientes al resumen de ventas', () => {
        const libro = crearLibroExcelVentas(ordenes);
        const resumen = libro.Sheets['Resumen mensual'];
        expect(resumen.B2.v).toBe(1);
        expect(resumen.C2.v).toBe(2);
    });

    it('acepta un período sin órdenes sin inventar registros', () => {
        const libro = crearLibroExcelVentas([]);
        expect(libro.Sheets['Detalle de ventas']['!ref']).toBe('A1:K1');
    });
});
