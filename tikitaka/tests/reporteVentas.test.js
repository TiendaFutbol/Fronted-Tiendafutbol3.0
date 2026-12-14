import { describe, expect, it } from 'vitest';
import {
    crearResumenMensualVentas,
    esVentaConfirmada,
    obtenerDestinatarioOrden,
    obtenerFechaOrden
} from '../src/utils/reporteVentas';

const ordenesPrueba = [
    {
        id: 1,
        estado: 'pagada',
        fecha: '2026-11-15T12:00:00Z',
        nombreEnvio: 'Ana',
        apellidoEnvio: 'Pérez',
        total: 20000,
        items: [{ cantidad: 2 }]
    },
    {
        id: 2,
        estado: 'pendiente',
        fecha: '2026-11-16T12:00:00Z',
        total: 8000,
        items: [{ cantidad: 1 }]
    },
    {
        id: 3,
        estado: 'entregada',
        fecha: '2026-12-02T12:00:00Z',
        total: 10000,
        items: [{ cantidad: 1 }, { cantidad: 2 }]
    }
];

describe('Cálculos del reporte de ventas', () => {
    it('considera confirmadas las órdenes pagadas, enviadas y entregadas', () => {
        expect(esVentaConfirmada(ordenesPrueba[0])).toBe(true);
        expect(esVentaConfirmada(ordenesPrueba[1])).toBe(false);
        expect(esVentaConfirmada(ordenesPrueba[2])).toBe(true);
    });

    it('agrupa únicamente ventas confirmadas por mes', () => {
        const resumen = crearResumenMensualVentas(ordenesPrueba);
        expect(resumen).toHaveLength(2);
        expect(resumen[0].ordenes).toBe(1);
        expect(resumen[0].unidades).toBe(2);
        expect(resumen[0].total).toBe(20000);
        expect(resumen[1].unidades).toBe(3);
        expect(resumen[1].total).toBe(10000);
    });

    it('devuelve null para una fecha inválida', () => {
        expect(obtenerFechaOrden({ fecha: 'fecha-invalida' })).toBeNull();
    });

    it('arma el destinatario con los campos de despacho reales', () => {
        expect(obtenerDestinatarioOrden(ordenesPrueba[0])).toBe('Ana Pérez');
    });
});
