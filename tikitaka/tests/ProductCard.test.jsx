import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderConProveedores } from './test-utils';
import ProductCard from '../src/components/ProductCard';
import { imagenProducto } from '../src/assets/imagenes';

const producto = {
    id: 1,
    titulo: 'Camiseta Chile Local 2024',
    precio: 39990,
    stock: 5,
    img: null
};

describe('Componente ProductCard', () => {
    it('muestra el título y el stock del producto', () => {
        renderConProveedores(<ProductCard producto={producto} />);
        expect(screen.getByText(producto.titulo)).toBeInTheDocument();
        expect(screen.getByText('5 disponibles')).toBeInTheDocument();
    });

    it('usa una imagen local cuando Oracle no tiene foto', () => {
        renderConProveedores(<ProductCard producto={producto} />);
        expect(screen.getByRole('img', { name: producto.titulo }))
            .toHaveAttribute('src', imagenProducto(producto));
    });

    it('conserva las rutas de imágenes públicas incluidas en el frontend', () => {
        expect(imagenProducto({ ...producto, img: '/productos/balon.svg' }))
            .toBe('/productos/balon.svg');
    });

    it('deshabilita la compra de un producto agotado', () => {
        renderConProveedores(<ProductCard producto={{ ...producto, stock: 0 }} />);
        expect(screen.getByRole('button', { name: 'Agregar al carrito' })).toBeDisabled();
    });
});
