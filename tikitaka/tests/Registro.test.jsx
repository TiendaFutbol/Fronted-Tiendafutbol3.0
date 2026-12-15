import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Registro from '../src/pages/tienda/Registro';
import { registro } from '../src/services/identidadService';

// Simulamos las llamadas HTTP y el botón de Google.
vi.mock('../src/services/identidadService', () => ({ registro: vi.fn() }));
vi.mock('../src/services/catalogoService', () => ({
    comunas: { listar: () => Promise.resolve([{ id: 3, nombre: 'Santiago' }]) }
}));
vi.mock('../src/components/AccesoGoogle', () => ({ default: () => null }));

async function enviarFormulario(correo) {
    render(<MemoryRouter><Registro /></MemoryRouter>);
    await screen.findByRole('option', { name: 'Santiago' }); // esperamos que carguen las comunas
    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: correo } });
    fireEvent.submit(screen.getByRole('button', { name: 'Registrarme' }).closest('form'));
}

describe('Página Registro', () => {
    it('envía los datos del formulario', async () => {
        registro.mockResolvedValue({});
        await enviarFormulario('ana@correo.cl');
        expect(registro).toHaveBeenCalledWith(expect.objectContaining({ correo: 'ana@correo.cl' }));
    });

    it('muestra el error si el correo ya existe', async () => {
        registro.mockRejectedValue(new Error('El correo ya está registrado'));
        await enviarFormulario('ana@correo.cl');
        expect(await screen.findByText('El correo ya está registrado')).toBeInTheDocument();
    });
});
