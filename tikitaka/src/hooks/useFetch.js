import { useEffect, useState } from 'react';

export function useFetch(cargar) {
    const [data, setData] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let activo = true;
        setLoading(true);
        setError('');
        setData([]);

        Promise.resolve()
            .then(cargar)
            .then(resultado => {
                if (activo) setData(resultado ?? []);
            })
            .catch(errorCarga => {
                if (activo) {
                    setError(errorCarga?.message || 'No se pudo cargar la información.');
                }
            })
            .finally(() => {
                if (activo) setLoading(false);
            });

        return () => {
            activo = false;
        };
    }, [cargar]);

    return { data, error, loading };
}
