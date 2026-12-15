import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Checkout from '../src/pages/tienda/Checkout';
import { useCarrito } from '../src/context/CarritoContext';
import { ordenes, pagar } from '../src/services/ventasService';

// Simulamos el usuario, el carrito y las llamadas HTTP.
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ usuario: { nombre: 'Ana' } }) }));
vi.mock('../src/context/CarritoContext', () => ({ useCarrito: vi.fn() }));
vi.mock('../src/services/catalogoService', () => ({
    regiones: { listar: () => Promise.resolve([]) },
    comunas: { listar: () => Promise.resolve([]) }
}));
vi.mock('../src/services/ventasService', () => ({ ordenes: { crear: vi.fn() }, pagar: vi.fn() }));

const producto = { id: 1, titulo: 'Balón', precio: 10000, stock: 5, cantidad: 1 };

describe('Página Checkout', () => {
    it('no deja comprar con el carrito vacío', () => {
        useCarrito.mockReturnValue({ items: [], total: 0, listo: true });
        render(<MemoryRouter><Checkout /></MemoryRouter>);
        expect(screen.getByRole('button', { name: /Confirmar y pagar/i })).toBeDisabled();
    });

    it('crea la orden y la paga', async () => {
        useCarrito.mockReturnValue({ items: [producto], total: 10000, listo: true, cargar: vi.fn() });
        ordenes.crear.mockResolvedValue({ id: 7 });
        render(<MemoryRouter><Checkout /></MemoryRouter>);

        fireEvent.submit(screen.getByRole('button', { name: /Confirmar y pagar/i }).closest('form'));

        await waitFor(() => expect(pagar).toHaveBeenCalledWith(7));
    });
});
