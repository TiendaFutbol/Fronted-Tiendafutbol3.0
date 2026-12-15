let cargaGoogle;
let clienteInicializado;
let receptorActivo;
let siguienteBoton = 0;

function cargarGoogle() {
    if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
    if (!cargaGoogle) {
        cargaGoogle = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://accounts.google.com/gsi/client';
            script.async = true;
            const tiempo = setTimeout(() => fallar(), 15000);

            function fallar() {
                clearTimeout(tiempo);
                script.remove();
                reject(new Error('No se pudo cargar Google. Revisa tu conexión e inténtalo nuevamente.'));
            }

            script.onload = () => {
                clearTimeout(tiempo);
                const identidad = window.google?.accounts?.id;
                if (identidad) resolve(identidad);
                else fallar();
            };
            script.onerror = fallar;
            document.head.appendChild(script);
        }).catch(error => {
            cargaGoogle = undefined;
            throw error;
        });
    }
    return cargaGoogle;
}

export async function prepararGoogle(clientId) {
    if (!clientId) throw new Error('El acceso con Google no está configurado.');
    const identidad = await cargarGoogle();
    if (clienteInicializado !== clientId) {
        identidad.initialize({
            client_id: clientId,
            auto_select: false,
            ux_mode: 'popup',
            callback: respuesta => {
                if (receptorActivo && respuesta.state === receptorActivo.estado) {
                    receptorActivo.recibir(respuesta.credential);
                }
            }
        });
        clienteInicializado = clientId;
    }
    return identidad;
}

export function mostrarBotonGoogle(identidad, contenedor, recibir, texto) {
    const estado = `tikitaka-google-${++siguienteBoton}`;
    receptorActivo = { estado, recibir };
    identidad.renderButton(contenedor, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: texto,
        locale: 'es',
        shape: 'rectangular',
        width: Math.max(200, Math.min(contenedor.clientWidth || 280, 320)),
        state: estado
    });
    return () => {
        if (receptorActivo?.estado === estado) receptorActivo = undefined;
        contenedor.replaceChildren();
    };
}
