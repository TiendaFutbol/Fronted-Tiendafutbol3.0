import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderConProveedores } from './test-utils';
import Footer from '../src/components/Footer';

describe('Componente Footer', () => {
    it('muestra el mensaje de la tienda', () => {
        renderConProveedores(<Footer />);
        expect(screen.getByText('Tu pasión. Tu juego. Tu estilo.')).toBeInTheDocument();
    });

    it('muestra el enlace de contacto', () => {
        renderConProveedores(<Footer />);
        expect(screen.getByRole('link', { name: 'Contacto' })).toHaveAttribute('href', '/contacto');
    });
});
