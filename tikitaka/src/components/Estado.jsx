export function Estado({ loading, error }) {
    if (loading) return <p role="status">Cargando...</p>;
    if (error) return <div className="alert alert-danger" role="alert">{error}</div>;
    return null;
}
