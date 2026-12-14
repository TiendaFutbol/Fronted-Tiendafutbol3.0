import { cambiarCantidad } from '../src/context/CarritoContext';
import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderConProveedores } from './test-utils';
import Carrito from '../src/pages/tienda/Carrito';
import ProductCard from '../src/components/ProductCard';

const producto = {
    id: 1,
    titulo: 'Camiseta Chile Local 2024',
    precio: 39990,
    stock: 5
};

describe('Página Carrito', () => {
    it('muestra el carrito vacío', () => {
        renderConProveedores(<Carrito />);
        expect(screen.getByText(/Tu carrito está vacío/i)).toBeInTheDocument();
    });

    it('agrega un producto al carrito', () => {
        renderConProveedores(<><ProductCard producto={producto} /><Carrito /></>);
        fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
        expect(screen.getByRole('spinbutton')).toHaveValue(1);
        expect(screen.getByText(/Total:/i)).toBeInTheDocument();
    });

    it('elimina un producto del carrito', () => {
        renderConProveedores(<><ProductCard producto={producto} /><Carrito /></>);
        fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
        fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
        expect(screen.getByText(/Tu carrito está vacío/i)).toBeInTheDocument();
    });
});


describe('Reglas del carrito', () => {
    const producto = { id: 1, titulo: 'Balón', precio: 12000, stock: 4 };

    it('agrega un producto nuevo con la cantidad indicada', () => {
        expect(cambiarCantidad([], producto, 2)).toEqual([{ ...producto, cantidad: 2 }]);
    });

    it('actualiza la cantidad de un producto existente', () => {
        expect(cambiarCantidad([{ ...producto, cantidad: 1 }], producto, 3))
            .toEqual([{ ...producto, cantidad: 3 }]);
    });

    it('elimina un producto cuando la cantidad es cero', () => {
        expect(cambiarCantidad([{ ...producto, cantidad: 1 }], producto, 0)).toEqual([]);
    });

    it('rechaza cantidades que superan el stock', () => {
        const carritoActual = [{ ...producto, cantidad: 1 }];
        expect(cambiarCantidad(carritoActual, producto, 5)).toBe(carritoActual);
    });
});
