import * as XLSX from 'xlsx';
import { crearResumenMensualVentas, obtenerFechaOrden, obtenerDestinatarioOrden } from './reporteVentas';

function crearFilasResumenMensual(ordenes) {
    return crearResumenMensualVentas(ordenes).map(mes => ({
        Mes: mes.nombre,
        Ordenes: mes.ordenes,
        Unidades: mes.unidades,
        Ventas: mes.total
    }));
}


function crearDetalleOrdenes(ordenes, nombresProductos = {}) {
    const filas = [];

    ordenes.forEach(orden => {
        const fecha = obtenerFechaOrden(orden);
        const destinatario = obtenerDestinatarioOrden(orden);
        const items = Array.isArray(orden.items) ? orden.items : [];

        if (items.length === 0) {
            filas.push({
                'N° orden': orden.id,
                Fecha: fecha,
                Destinatario: destinatario,
                Correo: orden.correoEnvio || '',
                Estado: orden.estado || '',
                'ID producto': '',
                Producto: '',
                Cantidad: '',
                'Precio unitario': '',
                Subtotal: '',
                Total: Number(orden.total || 0)
            });
            return;
        }

        items.forEach((item, indiceItem) => {
            const cantidad = Number(item.cantidad || 0);
            const precioUnitario = Number(item.precioUnitario || 0);
            filas.push({
                'N° orden': orden.id,
                Fecha: fecha,
                Destinatario: destinatario,
                Correo: orden.correoEnvio || '',
                Estado: orden.estado || '',
                'ID producto': item.productoId ?? '',
                Producto: nombresProductos[item.productoId] || '',
                Cantidad: cantidad,
                'Precio unitario': precioUnitario,
                Subtotal: cantidad * precioUnitario,
                Total: indiceItem === 0 ? Number(orden.total || 0) : null
            });
        });
    });

    return filas;
}

function aplicarFormatoNumerico(hoja, columnas) {
    if (!hoja['!ref']) return;
    const rango = XLSX.utils.decode_range(hoja['!ref']);
    for (let fila = 1; fila <= rango.e.r; fila += 1) {
        columnas.forEach(columna => {
            const celda = hoja[XLSX.utils.encode_cell({ r: fila, c: columna })];
            if (celda && typeof celda.v === 'number') celda.z = '$#,##0';
        });
    }
}

function aplicarFormatoFecha(hoja, columna) {
    if (!hoja['!ref']) return;
    const rango = XLSX.utils.decode_range(hoja['!ref']);
    for (let fila = 1; fila <= rango.e.r; fila += 1) {
        const celda = hoja[XLSX.utils.encode_cell({ r: fila, c: columna })];
        if (celda && celda.v !== undefined && celda.v !== null && celda.v !== '') celda.z = 'dd/mm/yyyy';
    }
}

export function crearLibroExcelVentas(ordenesFiltradas, nombresProductos = {}) {
    const ordenes = Array.isArray(ordenesFiltradas) ? ordenesFiltradas : [];
    const libro = XLSX.utils.book_new();
    const columnasResumen = ['Mes', 'Ordenes', 'Unidades', 'Ventas'];
    const columnasDetalle = [
        'N° orden', 'Fecha', 'Destinatario', 'Correo', 'Estado', 'ID producto',
        'Producto', 'Cantidad', 'Precio unitario', 'Subtotal', 'Total'
    ];

    const filasResumen = crearFilasResumenMensual(ordenes);
    const filasDetalle = crearDetalleOrdenes(ordenes, nombresProductos);
    const hojaResumen = XLSX.utils.aoa_to_sheet([columnasResumen]);
    const hojaDetalle = XLSX.utils.aoa_to_sheet([columnasDetalle]);

    if (filasResumen.length) {
        XLSX.utils.sheet_add_json(hojaResumen, filasResumen, {
            header: columnasResumen,
            skipHeader: true,
            origin: 'A2'
        });
    }
    if (filasDetalle.length) {
        XLSX.utils.sheet_add_json(hojaDetalle, filasDetalle, {
            header: columnasDetalle,
            skipHeader: true,
            origin: 'A2'
        });
    }

    hojaResumen['!cols'] = [{ wch: 24 }, { wch: 12 }, { wch: 12 }, { wch: 18 }];
    hojaDetalle['!cols'] = [
        { wch: 12 }, { wch: 16 }, { wch: 28 }, { wch: 28 }, { wch: 16 },
        { wch: 14 }, { wch: 32 }, { wch: 12 }, { wch: 18 }, { wch: 18 }, { wch: 18 }
    ];

    aplicarFormatoNumerico(hojaResumen, [3]);
    aplicarFormatoNumerico(hojaDetalle, [8, 9, 10]);
    aplicarFormatoFecha(hojaDetalle, 1);

    if (hojaResumen['!ref']) hojaResumen['!autofilter'] = { ref: hojaResumen['!ref'] };
    if (hojaDetalle['!ref']) hojaDetalle['!autofilter'] = { ref: hojaDetalle['!ref'] };

    XLSX.utils.book_append_sheet(libro, hojaResumen, 'Resumen mensual');
    XLSX.utils.book_append_sheet(libro, hojaDetalle, 'Detalle de ventas');
    return libro;
}

export function exportarVentasExcel(ordenesFiltradas, nombresProductos = {}, fecha = new Date()) {
    const libro = crearLibroExcelVentas(ordenesFiltradas, nombresProductos);
    const fechaArchivo = [
        fecha.getFullYear(),
        String(fecha.getMonth() + 1).padStart(2, '0'),
        String(fecha.getDate()).padStart(2, '0')
    ].join('-');
    XLSX.writeFile(libro, `Reporte_Ventas_${fechaArchivo}.xlsx`, { bookType: 'xlsx', cellDates: true });
}
