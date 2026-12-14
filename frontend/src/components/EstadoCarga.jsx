export default function EstadoCarga({ cargando, error, onReintentar }) {
  if (cargando) {
    return (
      <output className="d-block text-center py-4">
        <div className="spinner-border text-success" aria-hidden="true"></div>
        <p className="mt-2 mb-0 text-muted">Cargando...</p>
      </output>
    );
  }
  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <p className="mb-2">{error}</p>
        {onReintentar && (
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={onReintentar}
          >
            Reintentar
          </button>
        )}
      </div>
    );
  }
  return null;
}
