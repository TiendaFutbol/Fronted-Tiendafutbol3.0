import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { carrito, vaciarCarrito } from '../services/ventasService';
import { productos, ofertasVigentes } from '../services/catalogoService';
import { precioConOferta } from '../utils/precios';

const CarritoContext = createContext();
const claveCarritoVisitante = 'tt-carrito-visitante';

function obtenerCarritoVisitante() {
    try {
        return JSON.parse(sessionStorage.getItem(claveCarritoVisitante)) || [];
    } catch {
        return [];
    }
}

export function cambiarCantidad(items, producto, cantidad) {
    if (cantidad === 0) {
        return items.filter(item => item.id !== producto.id);
    }

    if (cantidad < 0 || cantidad > producto.stock || !Number.isInteger(cantidad)) {
        return items;
    }

    const productoExiste = items.some(item => item.id === producto.id);
    if (productoExiste) {
        return items.map(item => (
            item.id === producto.id ? { ...item, cantidad } : item
        ));
    }

    return [...items, { ...producto, cantidad }];
}

export function CarritoProvider({ children }) {
    const { usuario, cargando } = useAuth();
    const idUsuario = usuario?.id;
    const usuarioActivo = useRef(idUsuario);
    const bloqueoOperacion = useRef(false);

    usuarioActivo.current = idUsuario;

    const [items, setItems] = useState(obtenerCarritoVisitante);
    const [error, setError] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const [listo, setListo] = useState(!idUsuario);

    async function cargarCarrito(idUsuarioSolicitado = idUsuario) {
        try {
            const [filasCarrito, catalogoProductos, ofertasActivas] = await Promise.all([
                carrito.listar(),
                productos.listar(),
                ofertasVigentes()
            ]);

            const carritoActualizado = filasCarrito.map(filaCarrito => {
                const producto = catalogoProductos.find(
                    productoCatalogo => productoCatalogo.id === filaCarrito.productoId
                );

                if (!producto) {
                    return {
                        id: filaCarrito.productoId,
                        carritoId: filaCarrito.id,
                        titulo: 'Producto no disponible',
                        stock: 0,
                        precio: 0,
                        cantidad: filaCarrito.cantidad
                    };
                }

                return {
                    ...producto,
                    precio: precioConOferta(producto, ofertasActivas),
                    carritoId: filaCarrito.id,
                    cantidad: filaCarrito.cantidad
                };
            });

            if (usuarioActivo.current === idUsuarioSolicitado) {
                setItems(carritoActualizado);
                setListo(true);
            }
        } catch (errorCarga) {
            if (usuarioActivo.current === idUsuarioSolicitado) {
                setListo(false);
                setError(errorCarga.message);
            }
            throw errorCarga;
        }
    }

    useEffect(() => {
        if (cargando) return undefined;

        let efectoVigente = true;
        setError('');

        if (!idUsuario) {
            setItems(obtenerCarritoVisitante());
            setListo(true);
            setOcupado(false);
            return undefined;
        }

        setListo(false);
        setItems([]);
        setOcupado(true);

        async function iniciarCarritoDeUsuario() {
            const productosPendientes = obtenerCarritoVisitante();
            const productosRechazados = [];

            for (const producto of productosPendientes) {
                if (!efectoVigente || usuarioActivo.current !== idUsuario) return;

                let migrado = false;
                try {
                    await carrito.crear({
                        productoId: producto.id,
                        cantidad: producto.cantidad
                    });
                    migrado = true;
                } catch (errorCarga) {
                    productosRechazados.push(`${producto.titulo}: ${errorCarga.message}`);
                }

                if (!efectoVigente || usuarioActivo.current !== idUsuario) return;

                if (migrado) {
                    const productosRestantes = obtenerCarritoVisitante().filter(
                        item => item.id !== producto.id
                    );
                    if (productosRestantes.length) {
                        sessionStorage.setItem(claveCarritoVisitante, JSON.stringify(productosRestantes));
                    } else {
                        sessionStorage.removeItem(claveCarritoVisitante);
                    }
                }
            }

            if (!efectoVigente) return;

            await cargarCarrito(idUsuario);

            if (productosRechazados.length && efectoVigente) {
                setError(productosRechazados.join('. '));
            }
        }

        iniciarCarritoDeUsuario()
            .catch(errorCarga => {
                if (efectoVigente) setError(errorCarga.message);
            })
            .finally(() => {
                if (efectoVigente) setOcupado(false);
            });

        return () => {
            efectoVigente = false;
        };
    }, [idUsuario, cargando]);

    useEffect(() => {
        if (!idUsuario) {
            sessionStorage.setItem(claveCarritoVisitante, JSON.stringify(items));
        }
    }, [items, idUsuario]);

    async function ejecutarOperacion(accion) {
        if (bloqueoOperacion.current || ocupado) return;

        bloqueoOperacion.current = true;
        setOcupado(true);
        setError('');

        try {
            await accion();
            if (usuarioActivo.current === idUsuario) {
                await cargarCarrito();
            }
        } catch (errorOperacion) {
            if (usuarioActivo.current === idUsuario) {
                setError(errorOperacion.message);
            }
        } finally {
            bloqueoOperacion.current = false;
            if (usuarioActivo.current === idUsuario) {
                setOcupado(false);
            }
        }
    }

    function actualizarCarritoLocal(actualizar) {
        setItems(itemsActuales => actualizar(itemsActuales));
    }

    function agregar(producto) {
        if (cargando) return;

        if (!idUsuario) {
            const cantidadActual = items.find(item => item.id === producto.id)?.cantidad || 0;
            const nuevaCantidad = cantidadActual + 1;

            if (nuevaCantidad > producto.stock) {
                setError('Stock insuficiente');
                return;
            }

            setError('');
            actualizarCarritoLocal(itemsActuales => (
                cambiarCantidad(itemsActuales, producto, nuevaCantidad)
            ));
            return;
        }

        if (!listo) return;
        return ejecutarOperacion(() => carrito.crear({ productoId: producto.id, cantidad: 1 }));
    }

    function cambiarUnidades(producto, nuevaCantidad) {
        if (!Number.isInteger(nuevaCantidad) || nuevaCantidad < 0 || (nuevaCantidad > producto.stock && nuevaCantidad !== 0)) {
            setError('Cantidad inválida');
            return;
        }

        if (!idUsuario) {
            actualizarCarritoLocal(itemsActuales => (
                cambiarCantidad(itemsActuales, producto, nuevaCantidad)
            ));
            return;
        }

        if (!listo) return;
        return ejecutarOperacion(() => (
            nuevaCantidad === 0
                ? carrito.eliminar(producto.carritoId)
                : carrito.actualizar(producto.carritoId, { cantidad: nuevaCantidad })
        ));
    }

    function vaciar() {
        if (!idUsuario) {
            actualizarCarritoLocal(() => []);
            return;
        }
        return ejecutarOperacion(vaciarCarrito);
    }

    const total = items.reduce(
        (suma, producto) => suma + Number(producto.precio) * producto.cantidad,
        0
    );

    return (
        <CarritoContext.Provider value={{
            items,
            agregar,
            cantidad: cambiarUnidades,
            vaciar,
            total,
            cargar: cargarCarrito,
            error,
            ocupado,
            listo
        }}>
            {children}
        </CarritoContext.Provider>
    );
}

export const useCarrito = () => useContext(CarritoContext);
