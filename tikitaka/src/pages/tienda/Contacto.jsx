import { useState } from 'react';
import { contactos } from '../../services/contenidoService';
import { Campo } from '../../components/Campo';

export default function Contacto() {
    const [mensajeEstado, setMensajeEstado] = useState('');
    const [enviando, setEnviando] = useState(false);

    async function enviarContacto(evento) {
        evento.preventDefault();
        if (enviando) return;
        const formulario = evento.currentTarget;
        const datosContacto = Object.fromEntries(new FormData(formulario));

        try {
            setEnviando(true);
            setMensajeEstado('');
            await contactos.crear(datosContacto);
            setMensajeEstado('Consulta registrada correctamente.');
            formulario.reset();
        } catch (error) {
            setMensajeEstado(error.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <section className="form-panel">
            <h1>Contacto</h1>
            <form onSubmit={enviarContacto}>
                <Campo label="Nombre" name="nombre" maxLength={100} />
                <Campo label="Correo" name="email" type="email" maxLength={150} />
                <Campo label="Asunto" name="asunto" maxLength={200} required={false} />
                <label className="w-100">
                    Mensaje
                    <textarea className="form-control" name="mensaje" maxLength={1000} required />
                </label>
                <button className="btn neon mt-3" type="submit" disabled={enviando}>
                    {enviando ? 'Enviando...' : 'Enviar'}
                </button>
                {mensajeEstado && <p role="status">{mensajeEstado}</p>}
            </form>
        </section>
    );
}
