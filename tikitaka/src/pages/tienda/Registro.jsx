import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AccesoGoogle from '../../components/AccesoGoogle';
import { comunas } from '../../services/catalogoService';
import { registro } from '../../services/identidadService';
import { useFetch } from '../../hooks/useFetch';
import { Campo } from '../../components/Campo';
import { Estado } from '../../components/Estado';

export default function Registro() {
    const navegar = useNavigate();
    const ubicacion = useLocation();
    const consultaComunas = useFetch(comunas.listar);
    const [mensajeError, setMensajeError] = useState('');
    const [registrando, setRegistrando] = useState(false);
    const [registrandoGoogle, setRegistrandoGoogle] = useState(false);

    async function enviarRegistro(evento) {
        evento.preventDefault();
        if (registrando || registrandoGoogle || consultaComunas.loading || consultaComunas.error) return;

        const formulario = Object.fromEntries(new FormData(evento.currentTarget));
        setRegistrando(true);
        setMensajeError('');

        try {
            await registro({
                ...formulario,
                comunaId: formulario.comunaId ? Number(formulario.comunaId) : null,
                fechaNacimiento: formulario.fechaNacimiento || null
            });
            navegar('/login', { state: ubicacion.state });
        } catch (error) {
            setMensajeError(error.message);
        } finally {
            setRegistrando(false);
        }
    }

    return (
        <section className="form-panel">
            <h1>Crear cuenta</h1>
            <p>Regístrate para comprar y consultar tus pedidos.</p>
            <AccesoGoogle ocupado={registrando || registrandoGoogle} onOcupado={setRegistrandoGoogle} texto="signup_with" />
            <div className="auth-divider">o regístrate con tu correo</div>
            <form onSubmit={enviarRegistro}>
                <Campo label="RUN" name="run" maxLength={20} />
                <Campo label="Nombre" name="nombre" maxLength={100} />
                <Campo label="Apellido" name="apellido" maxLength={100} />
                <Campo label="Correo" name="correo" type="email" maxLength={150} />
                <Campo label="Fecha de nacimiento" name="fechaNacimiento" type="date" required={false} />
                <Campo label="Dirección" name="direccion" maxLength={200} required={false} />
                <Campo label="Contraseña" name="clave" type="password" minLength={8} maxLength={72} />
                <label className="w-100">
                    Comuna
                    <select className="form-select" name="comunaId" required>
                        <option value="">Selecciona una comuna</option>
                        {consultaComunas.data.map(comuna => (
                            <option key={comuna.id} value={comuna.id}>{comuna.nombre}</option>
                        ))}
                    </select>
                </label>
                <Estado {...consultaComunas} />
                {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
                <button className="btn neon mt-3 w-100" disabled={registrando || registrandoGoogle || consultaComunas.loading || Boolean(consultaComunas.error) || !consultaComunas.data.length}>
                    {registrando ? 'Registrando...' : 'Registrarme'}
                </button>
            </form>
            <p className="mt-3 mb-0">¿Ya tienes cuenta? <Link to="/login" state={ubicacion.state}>Iniciar sesión</Link></p>
        </section>
    );
}
