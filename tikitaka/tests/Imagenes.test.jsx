import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ImagenProducto from '../src/components/ImagenProducto';
import { imagenProducto, imagenPredeterminada } from '../src/assets/imagenes';

describe('Imágenes de productos', () => {
    it('usa la foto de la carpeta productos', () => {
        expect(imagenProducto({ img: '/productos/chile-local.png' })).toBe('/productos/chile-local.png');
    });

    it('muestra "Sin fotografía" si el producto no tiene foto', () => {
        expect(imagenProducto({ img: null })).toBe(imagenPredeterminada);
    });

    it('muestra "Sin fotografía" si la foto no carga', () => {
        render(<ImagenProducto producto={{ titulo: 'Balón', img: '/productos/no-existe.png' }} />);
        fireEvent.error(screen.getByRole('img'));
        expect(screen.getByRole('img')).toHaveAttribute('src', imagenPredeterminada);
    });
});
