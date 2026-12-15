import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthContext';
import { leerSesion } from '../src/services/api';
import { loginGoogle, registroGoogle } from '../src/services/identidadService';
import Login from '../src/pages/tienda/Login';
import CompletarRegistroGoogle from '../src/pages/tienda/CompletarRegistroGoogle';

vi.mock('../src/components/GoogleLoginButton', () => ({
    default: ({ onCredential, disabled }) => <button disabled={disabled} onClick={() => onCredential('credencial-prueba')}>Google de prueba</button>
}));
vi.mock('../src/services/identidadService', () => ({
    login: vi.fn(), perfil: vi.fn(), loginGoogle: vi.fn(), registroGoogle: vi.fn()
}));
vi.mock('../src/services/catalogoService', () => ({ comunas: { listar: vi.fn().mockResolvedValue([]) } }));

const sesionPrueba = { token: 'jwt-tikitaka', refreshToken: 'refresh-tikitaka', usuario: { id: 8, rol: 'cliente', correo: 'cliente@example.com', tieneClave: false, googleVinculado: true } };

function montar(ruta = '/login') {
    return render(<MemoryRouter initialEntries={[ruta]}><AuthProvider><Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<p>Registro tradicional</p>} />
        <Route path="/completar-registro-google" element={<CompletarRegistroGoogle />} />
        <Route path="/" element={<p>Inicio de la tienda</p>} />
    </Routes></AuthProvider></MemoryRouter>);
}

beforeEach(() => vi.clearAllMocks());

describe('Autenticación Google', () => {
    it('guarda el JWT de TikiTaka, no la credencial de Google', async () => {
        loginGoogle.mockResolvedValueOnce({ requiereRegistro: false, auth: sesionPrueba });
        montar();
        fireEvent.click(screen.getByRole('button', { name: 'Google de prueba' }));
        expect(await screen.findByText('Inicio de la tienda')).toBeInTheDocument();
        expect(leerSesion()).toEqual(sesionPrueba);
        expect(JSON.stringify(sessionStorage)).not.toContain('credencial-prueba');
    });
    it('solicita RUN y registra sin contraseña ni rol enviado por React', async () => {
        loginGoogle.mockResolvedValueOnce({ requiereRegistro: true, correo: 'cliente@example.com', nombre: 'Ana', apellido: 'Pérez' });
        registroGoogle.mockResolvedValueOnce(sesionPrueba);
        montar();
        fireEvent.click(screen.getByRole('button', { name: 'Google de prueba' }));
        expect(await screen.findByRole('heading', { name: 'Completar registro con Google' })).toBeInTheDocument();
        expect(leerSesion()).toBeNull();
        fireEvent.change(screen.getByLabelText('RUN'), { target: { value: '12345678-5' } });
        fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta con Google' }));
        await waitFor(() => expect(registroGoogle).toHaveBeenCalledWith({ credential: 'credencial-prueba', run: '12345678-5', nombre: 'Ana', apellido: 'Pérez', fechaNacimiento: null, comunaId: null, direccion: null }));
        expect(await screen.findByText('Inicio de la tienda')).toBeInTheDocument();
    });
    it('muestra un conflicto sin iniciar sesión ni duplicar cuenta', async () => {
        loginGoogle.mockRejectedValueOnce(new Error('La cuenta ya existe.'));
        montar();
        fireEvent.click(screen.getByRole('button', { name: 'Google de prueba' }));
        expect(await screen.findByText('La cuenta ya existe.')).toBeInTheDocument();
        expect(leerSesion()).toBeNull();
    });
    it('redirige al registro si se abre directamente la ruta de completar datos', async () => {
        montar('/completar-registro-google');
        expect(await screen.findByText('Registro tradicional')).toBeInTheDocument();
    });
});
