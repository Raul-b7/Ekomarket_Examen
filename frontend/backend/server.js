/**
 * API de EcoMarket con Express (respaldo antiguo).
 *
 * El sitio NO usa esta API: los datos vienen del backend Spring Boot (ecomarket-backend).
 * Lee los productos de MongoDB Atlas; necesita MONGO_URI en backend/.env o en el entorno.
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env'), quiet: true });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI;
// Orígenes que pueden llamar a la API, separados por coma. Por defecto, el sitio en Vite.
const ORIGENES = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origen) => origen.trim())
  .filter(Boolean);

const productoSchema = new mongoose.Schema({}, { strict: false });
const Producto = mongoose.model('Producto', productoSchema, 'productos');

const app = express();
app.use(cors({ origin: ORIGENES }));
app.use(express.json());

// Devuelve todos los productos de MongoDB.
async function listarProductos() {
  // lean() entrega objetos simples; se ocultan los campos internos de MongoDB.
  return Producto.find({}, { _id: 0, __v: 0 }).lean();
}

// Ruta de prueba: indica si la API está viva.
app.get('/api', (req, res) => {
  res.json({ mensaje: 'API EcoMarket funcionando' });
});

// Los errores se pasan con next() al manejador del final, que responde 500.
app.get('/api/productos', (req, res, next) => {
  listarProductos()
    .then((productos) => res.json(productos))
    .catch(next);
});

// El identificador legible de cada producto es su slug (por ejemplo "cepillo-de-fibra-natural").
app.get('/api/productos/:slug', (req, res, next) => {
  listarProductos()
    .then((productos) => {
      const producto = productos.find((item) => item.slug === req.params.slug);
      if (!producto) {
        res.status(404).json({ mensaje: 'Producto no encontrado' });
        return;
      }
      res.json(producto);
    })
    .catch(next);
});

// Cualquier otra ruta de /api no existe.
app.use('/api', (req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Manejador de errores: Express lo reconoce porque recibe cuatro parámetros.
// oxlint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  console.error('Error en la API:', error);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
});

async function iniciar() {
  if (!MONGO_URI) {
    console.error('MONGO_URI no está configurada (revisa backend/.env).');
    process.exit(1);
  }
  // Si la conexión falla, el servidor no arranca: así el error se ve de inmediato.
  try {
    await mongoose.connect(MONGO_URI, { dbName: 'ecomarket' });
    console.log(
      `MongoDB conectado a ${mongoose.connection.name}.${Producto.collection.name}`,
    );
  } catch (error) {
    console.error('Error al conectar MongoDB:', error.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`API EcoMarket en http://localhost:${PORT}/api`);
    console.log(`Orígenes permitidos (CORS): ${ORIGENES.join(', ')}`);
  });
}

iniciar();
