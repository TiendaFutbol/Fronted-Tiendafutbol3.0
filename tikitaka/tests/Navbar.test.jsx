import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderConProveedores } from './test-utils';
import Navbar from '../src/components/Navbar';

describe('Componente Navbar', () => {
    it('muestra el enlace de productos', () => {
        renderConProveedores(<Navbar />);
        expect(screen.getByRole('link', { name: 'Productos' })).toBeInTheDocument();
    });

    it('muestra un acceso directo y destacado al registro', () => {
        renderConProveedores(<Navbar />);
        expect(screen.getByRole('link', { name: 'Crear cuenta' })).toHaveAttribute('href', '/registro');
    });

    it('muestra el carrito vacío al iniciar', () => {
        renderConProveedores(<Navbar />);
        expect(screen.getByText('Carrito (0)')).toBeInTheDocument();
    });

    it('no muestra el panel admin al visitante', () => {
        renderConProveedores(<Navbar />);
        expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
    });
});
