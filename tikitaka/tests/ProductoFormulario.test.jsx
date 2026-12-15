import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProductoFormulario from '../src/pages/admin/ProductoFormulario';
import { productos } from '../src/services/catalogoService';

// Simulamos únicamente las llamadas HTTP del catálogo.
vi.mock('../src/services/catalogoService', () => ({
    categorias: { listar: () => Promise.resolve([]) },
    colecciones: { listar: () => Promise.resolve([]) },
    productos: { crear: vi.fn() },
    subirImagenProducto: vi.fn()
}));

async function llenarFormulario(precio) {
    render(<MemoryRouter><ProductoFormulario /></MemoryRouter>);
    fireEvent.change(await screen.findByLabelText('Título'), { target: { value: 'Camiseta Chile' } });
    fireEvent.change(screen.getByLabelText('Precio (CLP)'), { target: { value: precio } });
    fireEvent.submit(screen.getByRole('button', { name: 'Guardar producto' }).closest('form'));
}

describe('Formulario de producto', () => {
    it('no acepta un precio negativo', async () => {
        await llenarFormulario('-100');
        expect(screen.getByText('Revisa el título, el precio y el stock del producto.')).toBeInTheDocument();
    });

    it('crea el producto', async () => {
        productos.crear.mockResolvedValue({});
        await llenarFormulario('39990');
        await waitFor(() => expect(productos.crear).toHaveBeenCalledWith(
            expect.objectContaining({ titulo: 'Camiseta Chile', precio: 39990 })
        ));
    });
});
