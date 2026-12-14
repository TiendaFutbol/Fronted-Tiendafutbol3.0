import { describe, expect, it } from 'vitest';
import { validarImagenProducto } from '../src/utils/validacionesImagen';

describe('Validación de imágenes de productos', () => {
    it('acepta formatos permitidos', () => {
        expect(validarImagenProducto({ type: 'image/jpeg', size: 1024 })).toBe('');
        expect(validarImagenProducto({ type: 'image/png', size: 1024 })).toBe('');
        expect(validarImagenProducto({ type: 'image/webp', size: 1024 })).toBe('');
    });

    it('rechaza formatos no permitidos', () => {
        expect(validarImagenProducto({ type: 'image/gif', size: 1024 }))
            .toContain('JPG, PNG o WEBP');
    });

    it('rechaza archivos vacíos', () => {
        expect(validarImagenProducto({ type: 'image/jpeg', size: 0 })).toContain('vacío');
    });

    it('rechaza archivos de más de 5 MB', () => {
        expect(validarImagenProducto({ type: 'image/jpeg', size: 5 * 1024 * 1024 + 1 }))
            .toContain('5 MB');
    });

    it('rechaza la ausencia de archivo', () => {
        expect(validarImagenProducto(null)).toBe('Selecciona una imagen.');
    });
});
