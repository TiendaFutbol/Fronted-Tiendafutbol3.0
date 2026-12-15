# TikiTaka Football Store — Frontend

Frontend académico desarrollado con React 18, Vite, React Router, Bootstrap y Axios. Se conecta a cinco microservicios Spring Boot. El proyecto conserva el flujo de tienda, autenticación, carrito y administración.

## Requisitos

- Node.js 22 o una versión compatible con Vite 6.
- npm.
- Microservicios y base de datos configurados por el equipo para probar la integración real.

## Instalación y ejecución

Desde esta carpeta (`tikitaka/`):

```bash
npm install
npm run dev
```

Para compilar y probar:

```bash
npm run build
npm test
npm run test:coverage
```

La instalación genera `package-lock.json`; debe conservarse en Git para que el equipo instale versiones reproducibles. Si el repositorio está sin conexión a npm, la instalación y las pruebas deben completarse cuando vuelva a estar disponible el registro de paquetes.

La configuración de pruebas usa Vitest, jsdom y Testing Library. Si la pauta académica exige Jasmine/Karma de forma obligatoria, esa adaptación debe acordarse con el docente; el proyecto recibido ya estaba configurado con Vitest.

## Microservicios y variables de entorno

Crear un archivo `.env` a partir de `.env.example`. Las variables apuntan a las URL base de los microservicios:

| Variable | Servicio | URL local predeterminada |
|---|---|---|
| `VITE_IDENTIDAD_URL` | Identidad | `http://localhost:8081` |
| `VITE_CATALOGO_URL` | Catálogo | `http://localhost:8082` |
| `VITE_VENTAS_URL` | Ventas | `http://localhost:8083` |
| `VITE_CONTENIDO_URL` | Contenido | `http://localhost:8084` |
| `VITE_NOTIFICACIONES_URL` | Notificaciones | `http://localhost:8085` |

Las direcciones y puertos corresponden a los valores declarados en los archivos `application.yml` entregados. Los microservicios deben permitir el origen del frontend mediante su configuración CORS. No guardar secretos en variables `VITE_*`, porque Vite las expone al navegador.

## Organización del frontend

- `src/components`: navegación, pie de página, tarjetas, cuadrículas e interacción de imagen.
- `src/context`: autenticación y carrito.
- `src/hooks`: hooks reutilizables, como `useFetch`.
- `src/layouts`: estructura visual de tienda y administración.
- `src/pages/tienda`: páginas públicas y de cliente.
- `src/pages/admin`: módulos administrativos y formularios separados para productos, categorías y usuarios.
- `src/routes`: rutas públicas, privadas y administrativas.
- `src/services`: comunicación HTTP con cada microservicio.
- `src/utils`: validaciones, formato de precios y exportación Excel.
- `tests`: pruebas unitarias y de componentes.

## Funcionalidades implementadas de acuerdo con los contratos de código revisados

- Login, registro, perfil y renovación de access token mediante el endpoint de refresh entregado. El backend devuelve el mismo refresh token y no implementa rotación.
- Catálogo, categorías, colecciones, ofertas, regiones y comunas.
- Carrito y órdenes con los campos definidos por el microservicio de Ventas.
- Reporte con filtros por estado y fecha. Las órdenes pagadas, enviadas y entregadas se consideran ventas; las pendientes y canceladas aparecen en el detalle, pero no se suman al total vendido.
- Exportación `.xlsx` con resumen mensual y detalle por producto/orden. El contrato actual de Ventas expone `productoId`, cantidad y precio unitario; para mostrar nombres comerciales, el frontend consulta de forma puntual `GET /api/productos/{id}` en el microservicio de Catálogo. Si el catálogo no responde o el producto no existe, conserva su identificador.
- Dashboard con indicadores construidos desde los listados disponibles.
- Carga de imágenes de producto mediante `POST /api/productos/imagenes`, parámetro multipart `archivo`; el backend responde `{ "url": "..." }`. La URL se guarda en `img` al crear o editar el producto.

## Imágenes del catálogo

El frontend prioriza el valor `img` que devuelve el microservicio de Catálogo. Si no hay una URL, utiliza una ilustración genérica local como respaldo. Los recursos SVG públicos incluidos son ilustraciones, no fotografías comerciales. El ZIP entregado no contiene una colección de fotografías reales verificables para asignar a todos los productos. No se asignan imágenes externas sin comprobar que correspondan al producto y que exista autorización para utilizarlas.

El backend de Catálogo guarda las imágenes en el directorio configurado por `app.upload.dir` (por defecto `uploads/productos`) y publica `/uploads/productos/**`. Ese directorio debe persistir en el servidor donde se ejecuta el microservicio y ser accesible desde el navegador. Una URL de `localhost` guardada en la base de datos requiere que `VITE_CATALOGO_URL` apunte al host correcto en cada instalación.

## Seguridad y limitaciones conocidas

- Los tokens se almacenan en `sessionStorage`; son accesibles desde JavaScript y no protegen ante XSS. El endpoint `POST /api/auth/refresh` devuelve un access token nuevo y el mismo refresh token; el backend no implementa rotación ni revocación individual. No se cambia el esquema de autenticación desde React porque migrar a cookies HttpOnly requiere soporte y protección CSRF en el backend.
- React protege visualmente las rutas privadas y administrativas, pero la autorización real corresponde a Spring Security.
- El microservicio de Ventas devuelve IDs de producto dentro de los ítems de orden; no incluye títulos comerciales en `OrdenResponse`. El reporte y la boleta consultan esos IDs en el endpoint de detalle de Catálogo, con consultas limitadas en paralelo; si el catálogo no responde o el producto no existe, se muestra el ID como respaldo.
- El backend de Catálogo entregado no incluye una operación HTTP para borrar una imagen cargada. Si la carga termina bien y luego falla la creación/actualización del producto, el archivo podría quedar sin asociación. El frontend reutiliza la URL subida al reintentar, pero la limpieza definitiva requiere una operación del backend.
- Los nombres y correos que aparecen en reportes corresponden a los datos de despacho (`nombreEnvio`, `apellidoEnvio`, `correoEnvio`). Si el usuario pidió retiro o no entregó esos datos, el backend no proporciona una ficha de cliente embebida en la orden.
- La pantalla de administración evita descargar todas las órdenes para decidir si un producto puede eliminarse. El resultado final depende de las restricciones y reglas reales del backend/base de datos.
- No se han ejecutado pruebas de integración contra una instancia Oracle ni una sesión administrativa real en este entorno. Revisar los resultados locales antes de dar por demostrada la integración.

## Prueba manual recomendada

1. Iniciar los cinco microservicios y verificar que la base de datos está disponible.
2. Iniciar React con `npm run dev`.
3. Probar login de cliente y administrador, cierre de sesión y renovación de sesión.
4. Probar catálogo, búsqueda, categorías, ofertas, carrito, checkout y consulta de órdenes.
5. Probar como administrador la creación y edición de productos/categorías/usuarios.
6. Cargar una imagen, guardar producto, recargar la página y verificar que la imagen se recupera desde la URL del backend.
7. Abrir el reporte con órdenes reales; comprobar los filtros, totales, estados y detalle.
8. Exportar el XLSX, abrirlo con Excel o LibreOffice y comparar los totales con el reporte.
9. Probar accesos rápidos del dashboard y revisar errores de conexión.


## Registro e inicio de sesión con Google

El frontend utiliza el botón oficial de Google Identity Services. No requiere instalar una dependencia nueva.

- Copiar `.env.example` a `.env` si no existe y configurar `VITE_GOOGLE_CLIENT_ID` con el mismo identificador que utiliza Identidad. El Client ID es público; nunca colocar un Client Secret en React.
- En Google Auth Platform autorizar `http://localhost:5173` como origen JavaScript (y los orígenes de despliegue que correspondan).
- Usar la versión de Identidad con los endpoints `/api/auth/google`, `/api/auth/google/registro` y `/api/auth/google/vincular`, y la tabla de usuarios actualizada para `google_sub` y clave nullable.
- Ejecutar `npm ci`, `npm run build`, `npm test` y `npm run dev` desde `tikitaka`.
- Un visitante puede crear cuenta desde la barra superior, la pantalla de login o registro. Los nuevos usuarios Google deben completar RUN, nombre y apellido; la comuna, dirección y fecha de nacimiento son opcionales según el DTO de Identidad. La credencial temporal se conserva en memoria, no en URL, sessionStorage ni localStorage. Si se recarga la página, debe iniciar el flujo nuevamente.
- El perfil indica si Google está vinculado y permite vincular una cuenta tradicional con contraseña actual y correo coincidente. Las cuentas sin contraseña local no muestran el formulario de cambio de clave.
- El frontend almacena solamente los tokens de TikiTaka mediante el mecanismo de sesión existente. Los demás servicios no requieren configuración Google.
- Si Google no carga o la configuración no coincide, el registro y login tradicional siguen disponibles.
