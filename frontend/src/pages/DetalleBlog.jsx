import { Link, useParams } from 'react-router-dom';
import articulos from '../data/articulos.json';
import EncabezadoPagina from '../components/EncabezadoPagina';

const contenido = {
  'articulo-reducir-plastico': {
    tema: 'Reducción de residuos',
    parrafos: [
      'El plástico de un solo uso se ha vuelto tan común que muchas veces pasa desapercibido. Para reducirlo, identifica dónde aparece con mayor frecuencia en tu rutina y reemplázalo por alternativas simples.',
      'Lleva una botella reutilizable, usa bolsas de tela para tus compras y prefiere envases duraderos. También puedes cambiar algunos productos de higiene por opciones sólidas que evitan envoltorios innecesarios.',
      'No es necesario hacer todos los cambios al mismo tiempo. Mantener una alternativa reutilizable en tu bolso o mochila puede ser un primer paso fácil de sostener.',
    ],
    consejos: [
      'Lleva tu propia botella de agua.',
      'Usa bolsas reutilizables para frutas y compras.',
      'Prueba productos sólidos que reduzcan envases.',
      'Evita cubiertos y sorbetes de un solo uso.',
    ],
  },
  'articulo-cruelty-free': {
    tema: 'Cuidado personal',
    parrafos: [
      'El sello Cruelty-Free indica que un producto y sus ingredientes no fueron probados en animales durante su desarrollo. Revisar la certificación ayuda a comprender qué respalda realmente la etiqueta.',
      'Cruelty-Free no significa automáticamente que un producto sea vegano o que su envase sea ecológico. Son criterios diferentes y conviene revisarlos por separado al comparar alternativas.',
      'Busca sellos reconocidos y verifica que la certificación incluya también a los proveedores de ingredientes. Así podrás elegir con información más completa.',
    ],
    consejos: [
      'Busca certificaciones verificables en el envase.',
      'Comprueba si la certificación incluye a los proveedores.',
      'Revisa por separado los criterios veganos y de sostenibilidad del envase.',
    ],
  },
};

export default function DetalleBlog() {
  const { id } = useParams();
  const articulo = articulos.find((elemento) => elemento.id === id);
  const detalle = contenido[id];

  if (!articulo || !detalle) {
    return (
      <main className="container py-5">
        <div className="alert alert-warning">
          No encontramos ese artículo. <Link to="/blog">Volver al blog</Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      <EncabezadoPagina titulo={articulo.titulo} descripcion={detalle.tema} />
      <article className="container pb-5">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-8">
            <Link to="/blog" className="btn btn-link px-0">
              ← Volver al blog
            </Link>
            <img
              src={articulo.imagen}
              alt={articulo.alt}
              className="img-fluid rounded shadow-sm w-100 my-4"
            />
            {detalle.parrafos.map((parrafo) => (
              <p key={parrafo}>{parrafo}</p>
            ))}
            <h2 className="h4 mt-4">Consejos para empezar</h2>
            <ul>
              {detalle.consejos.map((consejo) => (
                <li key={consejo}>{consejo}</li>
              ))}
            </ul>
            <Link to="/productos" className="btn btn-success mt-3">
              Explorar productos
            </Link>
          </div>
        </div>
      </article>
    </main>
  );
}
