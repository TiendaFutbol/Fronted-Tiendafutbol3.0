import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderConProveedores } from './test-utils';
import Login from '../src/pages/tienda/Login';
import { login } from '../src/services/identidadService';

// Simulamos únicamente la llamada HTTP de inicio de sesión.
vi.mock('../src/services/identidadService', () => ({
    login: vi.fn(),
    perfil: vi.fn(),
    loginGoogle: vi.fn()
}));

describe('Página Login', () => {
    it('muestra los campos de correo y contraseña', () => {
        renderConProveedores(<Login />);
        expect(screen.getByLabelText(/Correo Electrónico/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Contraseña/i)).toBeInTheDocument();
    });

    it('muestra error si se envía con campos vacíos', () => {
        renderConProveedores(<Login />);
        fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
        expect(screen.getByText('Ingresa tu correo electrónico.')).toBeInTheDocument();
    });

    it('muestra error si el correo tiene formato inválido', () => {
        renderConProveedores(<Login />);
        fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), {
            target: { value: 'no-es-un-correo' }
        });
        fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
        expect(screen.getByText('Ingresa un correo válido.')).toBeInTheDocument();
    });

    it('muestra error si falta la contraseña', () => {
        renderConProveedores(<Login />);
        fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), {
            target: { value: 'cliente@example.com' }
        });
        fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
        expect(screen.getByText('Ingresa tu contraseña.')).toBeInTheDocument();
    });

    it('muestra el error si las credenciales son incorrectas', async () => {
        login.mockRejectedValueOnce(new Error('Correo o clave incorrectos'));
        renderConProveedores(<Login />);
        fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), {
            target: { value: 'cliente@example.com' }
        });
        fireEvent.change(screen.getByLabelText(/Contraseña/i), {
            target: { value: 'incorrecta' }
        });
        fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
        await waitFor(() => {
            expect(screen.getByText('Correo o clave incorrectos')).toBeInTheDocument();
        });
        expect(login).toHaveBeenCalledWith('cliente@example.com', 'incorrecta');
    });
});
