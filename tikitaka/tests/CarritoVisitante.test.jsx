import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderConProveedores } from './test-utils';
import ProductCard from '../src/components/ProductCard';
import Carrito from '../src/pages/tienda/Carrito';

const producto = { id: 1, titulo: 'Balón', precio: 10000, stock: 1 };

describe('Carrito sin iniciar sesión', () => {
    it('no deja agregar más unidades que el stock', () => {
        renderConProveedores(<><ProductCard producto={producto} /><Carrito /></>);
        fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
        fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
        expect(screen.getByRole('spinbutton')).toHaveValue(1);
    });

    it('guarda el carrito en el navegador', () => {
        renderConProveedores(<ProductCard producto={producto} />);
        fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
        expect(sessionStorage.getItem('tt-carrito-visitante')).toContain('Balón');
    });
});
