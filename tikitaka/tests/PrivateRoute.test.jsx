import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { useAuth } from '../src/context/AuthContext';
import PrivateRoute from '../src/routes/PrivateRoute';
import AdminRoute from '../src/routes/AdminRoute';

vi.mock('../src/context/AuthContext', () => ({ useAuth: vi.fn() }));

function renderRuta(ruta) {
    render(
        <MemoryRouter initialEntries={[ruta]}>
            <Routes>
                <Route path="/login" element={<p>Iniciar sesión</p>} />
                <Route path="/" element={<p>Inicio</p>} />
                <Route element={<PrivateRoute />}>
                    <Route path="/perfil" element={<p>Mi perfil</p>} />
                </Route>
                <Route element={<AdminRoute />}>
                    <Route path="/admin" element={<p>Panel admin</p>} />
                </Route>
            </Routes>
        </MemoryRouter>
    );
}

describe('Rutas protegidas', () => {
    it('redirige al login cuando no hay sesión', () => {
        useAuth.mockReturnValue({ usuario: null, cargando: false });
        renderRuta('/perfil');
        expect(screen.getByText('Iniciar sesión')).toBeInTheDocument();
    });

    it('permite entrar al perfil con sesión', () => {
        useAuth.mockReturnValue({ usuario: { rol: 'cliente' }, cargando: false });
        renderRuta('/perfil');
        expect(screen.getByText('Mi perfil')).toBeInTheDocument();
    });

    it('bloquea el panel administrativo a un cliente', () => {
        useAuth.mockReturnValue({ usuario: { rol: 'cliente' }, cargando: false });
        renderRuta('/admin');
        expect(screen.getByText('Inicio')).toBeInTheDocument();
    });

    it('permite entrar al administrador', () => {
        useAuth.mockReturnValue({ usuario: { rol: 'admin' }, cargando: false });
        renderRuta('/admin');
        expect(screen.getByText('Panel admin')).toBeInTheDocument();
    });
});
