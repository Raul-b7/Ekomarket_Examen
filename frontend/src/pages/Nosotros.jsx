import EncabezadoPagina from '../components/EncabezadoPagina';

export default function Nosotros() {
  return (
    <main>
      <EncabezadoPagina
        titulo="Nosotros"
        descripcion="Conoce el propósito que inspira a EcoMarket y nuestra forma de acercar el consumo responsable a más hogares."
      />

      <section className="container py-5">
        <div className="row g-4 justify-content-center">
          <article className="col-12 col-lg-8">
            <div className="card shadow-sm">
              <div className="card-body p-4">
                <h2 className="h4">Nuestra misión</h2>
                <p>
                  En EcoMarket queremos facilitar la elección de productos que cuidan
                  mejor el entorno. Reunimos alternativas sustentables para el hogar, el
                  cuidado personal y la alimentación en un solo lugar.
                </p>
                <h2 className="h4 mt-4">Nuestro compromiso</h2>
                <p className="mb-0">
                  Promovemos decisiones de compra informadas, la reducción de residuos y
                  el uso de productos reutilizables. Cada cambio cotidiano suma cuando se
                  mantiene en el tiempo.
                </p>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
