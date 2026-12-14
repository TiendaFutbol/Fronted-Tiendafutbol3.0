export default function TarjetaIndicador({ titulo, valor, detalle, clase }) {
    return (
        <div className={`dashboard-card ${clase}`}>
            <span>{titulo}</span>
            <strong>{valor}</strong>
            <small>{detalle}</small>
        </div>
    );
}
