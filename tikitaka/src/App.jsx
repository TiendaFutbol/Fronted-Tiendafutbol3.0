import { AuthProvider } from './context/AuthContext';
import { CarritoProvider } from './context/CarritoContext';
import AppRouter from './routes/AppRouter';
export default function App() {
    return <AuthProvider>
        <CarritoProvider>
            <AppRouter />
        </CarritoProvider>
    </AuthProvider>;
}
