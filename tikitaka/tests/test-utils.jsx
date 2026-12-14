import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthContext';
import { CarritoProvider } from '../src/context/CarritoContext';

export function renderConProveedores(componente) {
    return render(
        <MemoryRouter>
            <AuthProvider>
                <CarritoProvider>
                    {componente}
                </CarritoProvider>
            </AuthProvider>
        </MemoryRouter>
    );
}
