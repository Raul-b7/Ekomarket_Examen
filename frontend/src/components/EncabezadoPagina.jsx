export default function EncabezadoPagina({ titulo, descripcion, id, children }) {
  return (
    <div id={id} className="header-content container text-center py-5">
      <h1>{titulo}</h1>
      <p className="lead">{descripcion}</p>
      {children}
    </div>
  );
}
