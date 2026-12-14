const formatosImagenPermitidos = ['image/jpeg', 'image/png', 'image/webp'];
const tamanoMaximoImagen = 5 * 1024 * 1024;

export function validarImagenProducto(archivo) {
    if (!archivo) return 'Selecciona una imagen.';
    if (!formatosImagenPermitidos.includes(archivo.type)) {
        return 'Selecciona una imagen JPG, PNG o WEBP.';
    }
    if (!Number.isFinite(archivo.size) || archivo.size <= 0) {
        return 'El archivo seleccionado está vacío.';
    }
    if (archivo.size > tamanoMaximoImagen) {
        return 'La imagen no puede superar los 5 MB.';
    }
    return '';
}
