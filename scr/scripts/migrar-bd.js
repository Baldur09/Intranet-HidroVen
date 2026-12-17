require('dotenv').config();
const fs = require('fs');
const path = require('path');
const conexion = require('../conexion');
const { subirBufferACloudinary } = require('../config/cloudinary');

const CARPETA_PUBLIC = path.resolve(__dirname, '../public');

function normalizarCarpeta(valor) {
  return String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'general';
}

function resolverCarpetaPantalla(slug, nombre) {
  const base = normalizarCarpeta(slug || nombre) || 'general';
  if (base === 'aplicaciones' || base === 'apps') {
    return 'apps';
  }
  return base;
}

function queryAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    conexion.query(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function resolverRutaLocal(rutaWeb) {
  const limpia = String(rutaWeb || '').replace(/^\/+/, '');
  return path.join(CARPETA_PUBLIC, limpia);
}

async function migrarEnlaces() {
  const rows = await queryAsync(`
    SELECT e.Id, e.titulo, e.logo, e.logo_public_id, p.slug, p.nombre AS pantalla
    FROM enlaces e
    INNER JOIN subdivision s ON e.id_subdivision = s.Id
    INNER JOIN pantallas p ON s.id_pantalla = p.Id
    WHERE e.logo LIKE '/images/%'
  `);

  for (const row of rows) {
    const rutaDisco = resolverRutaLocal(row.logo);
    if (!fs.existsSync(rutaDisco)) {
      console.warn(`[ENLACE #${row.Id} ${row.titulo}] Archivo no encontrado en disco: ${rutaDisco}`);
      continue;
    }

    const subcarpeta = resolverCarpetaPantalla(row.slug, row.pantalla);
    const carpeta = `intranet_hidroven/logos/${subcarpeta}`;
    const buffer = fs.readFileSync(rutaDisco);
    const subida = await subirBufferACloudinary(buffer, { folder: carpeta });

    await queryAsync(
      `UPDATE enlaces SET logo = ?, logo_public_id = ? WHERE Id = ?`,
      [subida.url, subida.publicId, row.Id]
    );
    console.log(`[ENLACE #${row.Id} ${row.titulo}] Migrado a ${carpeta}`);
  }
}

async function migrarCarrusel() {
  const rows = await queryAsync(`
    SELECT Id, titulo, imagen, imagen_public_id
    FROM carrusel
    WHERE imagen LIKE '/images/%'
  `);

  for (const row of rows) {
    const rutaDisco = resolverRutaLocal(row.imagen);
    if (!fs.existsSync(rutaDisco)) {
      console.warn(`[CARRUSEL #${row.Id} ${row.titulo}] Archivo no encontrado en disco: ${rutaDisco}`);
      continue;
    }

    const buffer = fs.readFileSync(rutaDisco);
    const subida = await subirBufferACloudinary(buffer, { folder: 'intranet_hidroven/carrusel' });

    await queryAsync(
      `UPDATE carrusel SET imagen = ?, imagen_public_id = ? WHERE Id = ?`,
      [subida.url, subida.publicId, row.Id]
    );
    console.log(`[CARRUSEL #${row.Id} ${row.titulo}] Migrado a intranet_hidroven/carrusel`);
  }
}

async function main() {
  await migrarEnlaces();
  await migrarCarrusel();
  console.log('Migración de BD finalizada.');
  if (typeof conexion.end === 'function') {
    conexion.end(() => process.exit(0));
  } else {
    process.exit(0);
  }
}

main().catch((err) => {
  console.error('Error en migración de BD:', err);
  process.exit(1);
});