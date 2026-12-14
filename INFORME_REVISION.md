# Informe de revisión y refactorización — TikiTaka Frontend

**Fecha de revisión:** 14 de diciembre de 2026  
**Alcance:** frontend React y contraste de contratos con los cinco microservicios entregados.  
**Microservicios revisados:** Catálogo, Identidad, Ventas, Notificaciones y Contenido.

## 1. Resumen ejecutivo

Se reorganizó el frontend existente sin reemplazarlo por una aplicación nueva. Se conservaron las rutas y los flujos principales del sitio y se corrigieron responsabilidades mezcladas, referencias antiguas, la exportación del reporte, el mecanismo de selección y persistencia de imágenes, y el dashboard.

Los contratos de los cinco microservicios se inspeccionaron para alinear campos, métodos y rutas. **No se modificó el código de los microservicios ni la base de datos.**

El proyecto queda con mejoras implementadas y comprobaciones estáticas satisfactorias, pero no puede declararse completamente verificado: en este entorno no se pudo instalar el conjunto de dependencias Linux, ejecutar Vitest ni hacer pruebas integradas contra una base de datos y microservicios levantados.

## 2. Resultado de los seis requisitos obligatorios

| Requisito | Implementación | Pruebas / evidencia | Estado real |
|---|---|---|---|
| Exportación a Excel | Se implementó generación `.xlsx` con hojas de resumen mensual y detalle de órdenes/productos, encabezados, anchos, filtros y formato numérico. Se usan las órdenes filtradas por el usuario. | Código en `tikitaka/src/utils/exportarExcel.js`; prueba automatizada añadida en `tests/exportarExcel.test.js`, pero Vitest no pudo ejecutarse. No se pudo abrir un archivo Excel generado en este entorno porque `xlsx` no quedó instalado. | **Implementado, no verificado en ejecución.** |
| Reporte de ventas | Separación en filtros, resumen mensual y tabla; rango de fechas validado; estados separados; solo órdenes `pagada`, `enviada` y `entregada` cuentan como ventas confirmadas. | `ReportesView.jsx`, carpeta `src/pages/admin/reportes/` y utilidades compartidas en `src/utils/reporteVentas.js`. Contrato revisado con el microservicio Ventas. Sin base de datos activa no se verificaron totales reales. | **Implementado, falta prueba con datos reales.** |
| Fotografías de productos | El frontend usa el campo `img` entregado por Catálogo y deja de asociar imágenes por título de producto. Existe una ilustración genérica local como respaldo. | `src/assets/imagenes.js`, `src/components/ImagenProducto.jsx`. Se inspeccionaron los recursos incluidos. No se proporcionó una colección verificable de fotografías comerciales para todos los productos. | **Mecanismo corregido; catálogo fotográfico pendiente.** |
| Dashboard | Se mejoró la jerarquía, los accesos y los indicadores. Los estados de carga/error no se presentan como ceros. Para stock crítico se usa el endpoint disponible `GET /api/productos/criticos?maxStock=5`. | `DashboardView.jsx`, `src/pages/admin/dashboard/TarjetaIndicador.jsx` y `AccesosRapidos.jsx`. El endpoint fue comprobado en el código del microservicio, pero no contra una instancia viva. | **Implementado, falta prueba integrada y visual.** |
| Carga y edición de imágenes | Se creó selector independiente con vista previa, nombre de archivo, quitar/reemplazar y validaciones JPG/PNG/WEBP de hasta 5 MB, coincidentes con Catálogo. Se utiliza `POST /api/productos/imagenes` con multipart `archivo`; la URL devuelta se guarda en `img`. Al editar sin una imagen nueva se conserva la anterior. | `src/components/CargarImagen.jsx`, `src/utils/validacionesImagen.js` y `src/pages/admin/ProductoFormulario.jsx`. El contrato fue cotejado con Catálogo. No se pudo realizar la secuencia real crear/recargar/editar. | **Implementado según contrato; persistencia real pendiente de prueba.** |
| Buenas prácticas y organización | Componentes, formularios, páginas administrativas, componentes del reporte y utilidades separados; imports descriptivos; código más legible; raíz de dependencias duplicada retirada; reglas de ignorado mejoradas. | Se analizaron 93 archivos JS/JSX. El parser Babel no encontró errores de sintaxis y no se encontraron imports relativos rotos. Se ejecutaron 10 comprobaciones directas de utilidades. | **Refactorización aplicada y revisión estática satisfactoria; ejecución completa pendiente.** |

## 3. Archivos creados o separados

- `tikitaka/src/components/CargarImagen.jsx`: selección, previsualización y validación inicial de imágenes.
- `tikitaka/src/components/Campo.jsx` y `Estado.jsx`: componentes de formulario y estados comunes separados.
- `tikitaka/src/components/Navbar.jsx`, `Footer.jsx`, `ProductCard.jsx` y `ProductGrid.jsx`: componentes de interfaz independientes.
- `tikitaka/src/pages/admin/ProductoFormulario.jsx`, `CategoriaFormulario.jsx` y `UsuarioFormulario.jsx`: formularios con responsabilidades específicas.
- `tikitaka/src/pages/admin/Boleta.jsx`, `Ordenes.jsx`, `Perfil.jsx` e `HistorialCompras.jsx`: páginas administrativas separadas.
- `tikitaka/src/pages/admin/dashboard/TarjetaIndicador.jsx` y `AccesosRapidos.jsx`: módulos visuales del dashboard.
- `tikitaka/src/pages/admin/reportes/FiltrosVentas.jsx`, `ResumenVentas.jsx` y `TablaVentas.jsx`: partes independientes del reporte.
- `tikitaka/src/utils/exportarExcel.js`: generación de libro XLSX.
- `tikitaka/src/utils/reporteVentas.js`: reglas compartidas para ventas confirmadas, fechas, destinatario y agrupación mensual.
- `tikitaka/src/utils/validacionesImagen.js`: validación del tipo y tamaño de imagen.

## 4. Archivos existentes modificados y motivo

- `tikitaka/src/pages/admin/AdministracionCrud.jsx`: se eliminaron formularios genéricos para entidades con DTO distintos y la descarga de todas las órdenes previa al intento de eliminar un producto.
- `tikitaka/src/pages/admin/ReportesView.jsx`: quedó como coordinador de filtros, resumen, tabla y exportación; la generación del Excel se trasladó a utilidades.
- `tikitaka/src/pages/admin/DashboardView.jsx`: indicadores con estados de carga/error y consulta específica de productos críticos.
- `tikitaka/src/services/catalogoService.js`: carga de imagen conforme al parámetro multipart y consulta puntual de productos por ID para obtener títulos en órdenes/boletas.
- `tikitaka/src/services/api.js`, `context/AuthContext.jsx` y `context/CarritoContext.jsx`: ajustes de legibilidad, manejo de sesión y conservación de productos del carrito si falla su migración.
- `tikitaka/src/components/ImagenProducto.jsx` y `assets/imagenes.js`: uso del campo `img` del backend y respaldo sin manipulación directa del DOM.
- Páginas de tienda y administración: nombres más descriptivos, campos alineados con los DTO revisados y estados de carga/error más claros.
- Pruebas existentes: imports actualizados a los nuevos archivos y pruebas unitarias nuevas para cálculos, exportación y validación de imagen.
- `README.md`, `tikitaka/README.md`, `.gitignore` y `tikitaka/.gitignore`: documentación y exclusiones de dependencias, secretos y archivos generados.
- `tikitaka/vite.config.js`: configuración de pruebas compatible con Vitest.

## 5. Archivos retirados o recursos descartados

- Se retiró el `package.json` duplicado en la raíz, que contenía solamente `xlsx`; la dependencia quedó declarada en el `package.json` real de la aplicación `tikitaka/`.
- Se retiró `src/components/ui.jsx` una vez separados `Campo` y `Estado` y actualizados sus imports.
- Se retiró el antiguo `src/pages/admin/Paginas.jsx` tras separar sus pantallas y ajustar el router.
- Se retiraron recursos de `src/assets/productos` que no eran utilizados por la aplicación y un CSV de fuentes de imágenes que no constituía una biblioteca de fotografías integradas y verificadas. Se conservó `sin-foto.svg` como respaldo.
- Los SVG de `public/productos` se mantienen; son ilustraciones, no fotografías reales.

## 6. Contratos de microservicios revisados

### Catálogo

- Creación/actualización de productos con los campos del DTO revisado (`titulo`, `precio`, `img`, `descripcion`, `categoriaId`, `esPortada`, `ordenDestacado`, `stock`, `coleccionIds`).
- Carga de imagen: `POST /api/productos/imagenes`, multipart `archivo`, respuesta con `url`.
- Restricciones del backend: JPG, PNG o WEBP, máximo 5 MB.
- Consulta de producto: `GET /api/productos/{id}`; consulta de stock crítico: `GET /api/productos/criticos?maxStock=5`.
- El servidor guarda las imágenes en `uploads/productos` por defecto y expone `/uploads/productos/**`. El directorio debe persistir en el despliegue.

### Identidad

- Login usa `correo` y `clave`; el registro y la actualización usan los campos definidos en sus DTO.
- Los roles revisados son `admin` y `cliente`.
- El endpoint de refresh devuelve un access token nuevo y el mismo refresh token; el backend entregado no realiza rotación ni revocación individual.

### Ventas

- `OrdenResponse` incluye datos de despacho y los ítems (`productoId`, `cantidad`, `precioUnitario`); no incluye directamente el nombre comercial de cada producto ni una ficha separada del cliente.
- El frontend consulta productos por ID de forma acotada para intentar resolver el nombre. Si no está disponible, conserva el ID en vez de inventar el nombre.
- Los estados observados son `pendiente`, `pagada`, `enviada`, `entregada` y `cancelada`.

### Notificaciones y Contenido

Se revisaron rutas y DTO de lectura/creación/actualización de notificaciones, contacto, publicaciones, categorías y comentarios. El frontend conserva el uso de los campos observados en esos contratos.

## 7. Resultados de comprobaciones

| Comprobación | Resultado |
|---|---|
| Parser Babel para JS/JSX en `src` y `tests` | 93 archivos analizados; 0 errores de sintaxis. |
| Imports relativos | 0 imports locales sin archivo de destino. |
| Comprobaciones directas de utilidades | 13/13 correctas: estados de venta, agrupación mensual, cantidades/importes, destinatario, tipo/tamaño de imagen (incluidos archivo vacío y límite de tamaño) y cálculo de oferta. |
| Vitest | **No ejecutado correctamente.** La instalación de dependencias reutilizada era de Windows; el entorno Linux no tenía `@rollup/rollup-linux-x64-gnu`. El ejecutable `.bin/vitest` tampoco tenía permiso de ejecución en Linux. La invocación directa de Vitest terminó con el error de módulo opcional de Rollup. |
| `npm install` | **Bloqueado por red/DNS** al intentar acceder a `registry.npmjs.org` (`EAI_AGAIN`). |
| `npm run build` | No pudo iniciarse: el ejecutable `.bin/vite` del árbol de dependencias de Windows no tenía permiso de ejecución en Linux. La alternativa de compilación con esbuild también quedó bloqueada por binarios de plataforma Windows. No se atribuye este bloqueo a un error del código de la aplicación. |
| Generación y apertura de `.xlsx` | No verificadas; el paquete `xlsx` no estaba instalado en el entorno. El código y la prueba quedan incluidos. |
| Integración real con Oracle y microservicios | No ejecutada; no había servicios/base de datos activos ni sesión administrativa real. |
| Compilación de microservicios | No ejecutada; no se modificaron los microservicios y Maven no estaba disponible en el entorno. |

## 8. Limitaciones y tareas finales necesarias en el entorno del equipo

1. Instalar dependencias desde la carpeta `tikitaka/` con `npm install`. La copia entregada no incluye `node_modules` ni un `package-lock.json` fabricado. La instalación debe generar el lockfile real y este debe conservarse en Git.
2. Ejecutar `npm run build` y `npm test`; corregir cualquier fallo que aparezca y guardar el resultado.
3. Iniciar los cinco microservicios y Oracle con su configuración local; probar login, catálogo, carrito, órdenes, dashboard, reporte y carga de imágenes con datos reales.
4. Probar el ciclo completo de imagen: crear producto, recargar, editar con una nueva imagen y editar sin reemplazarla. Confirmar que `uploads/productos` persiste en el servidor.
5. Solicitar o incorporar fotografías de producto reales con autorización de uso. Los archivos incluidos no contienen una colección verificada de fotos comerciales para todo el catálogo.
6. El backend de Catálogo no incluye una operación para borrar una imagen ya cargada. Si la carga termina y luego falla el guardado del producto, puede quedar un archivo sin asociación; resolver la limpieza requeriría un endpoint/cambio backend autorizado.
7. Los tokens permanecen en `sessionStorage` y son accesibles desde JavaScript. Migrar a cookies HttpOnly y protección CSRF requiere soporte del backend y una decisión coordinada; no se hizo un cambio unilateral.
8. El dashboard utiliza listados existentes para contar productos, usuarios y órdenes porque los contratos entregados no exponen un endpoint agregado para todos esos indicadores. Para mejorar eficiencia a escala sería necesario un endpoint estadístico autorizado.
9. En reportes/boletas, el nombre de producto se resuelve mediante `GET /api/productos/{id}`; si un producto fue eliminado o el catálogo falla, se muestra el ID. No se alteraron las reglas del microservicio.

## 9. Comandos para completar la validación local

Desde la raíz del repositorio:

```powershell
cd tikitaka
npm install
npm run build
npm test
npm run dev
```

Después de `npm install`, revisar y conservar `package-lock.json`. No subir `.env` ni `node_modules` al repositorio.

## 10. Conclusión

La refactorización y los cambios de frontend descritos están incorporados en esta entrega. La revisión estática y las comprobaciones directas de utilidades fueron satisfactorias. Sin embargo, **no se declara el proyecto completamente terminado ni validado** hasta ejecutar Vitest, la compilación, la exportación real de Excel y las pruebas de integración/flujo manual con los microservicios y Oracle activos. Las fotografías comerciales también requieren los archivos originales autorizados.
