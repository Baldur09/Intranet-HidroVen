require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { subirBufferACloudinary } = require('../config/cloudinary');

const CARPETA_PUBLIC_IMAGES = path.resolve(__dirname, '../public/images');

const LOGOS_ESTATICOS = [
  {
    clave: 'login_inicio',
    archivoRelativo: 'Logo_Hidroven_Inicio.jpg',
    folder: 'intranet_hidroven/institucional',
    publicId: 'logo-hidroven-inicio'
  },
  {
    clave: 'logo_hidroven_nuevo',
    archivoRelativo: 'logo_hidroven_nuevo.png',
    folder: 'intranet_hidroven/institucional',
    publicId: 'logo-hidroven-nuevo'
  },
  {
    clave: 'favicon_clasico',
    archivoRelativo: 'Logo_Hidroven_grandeClasisc.jpg',
    folder: 'intranet_hidroven/institucional',
    publicId: 'logo-hidroven-grande-clasisc'
  },
  {
    clave: 'logo_hidroven_grande',
    archivoRelativo: 'Logo_Hidroven_grande.jpg',
    folder: 'intranet_hidroven/institucional',
    publicId: 'logo-hidroven-grande'
  },
  {
    clave: 'logo_hidroven_grande_now',
    archivoRelativo: 'Logo_Hidroven_grandeNow.jpg',
    folder: 'intranet_hidroven/institucional',
    publicId: 'logo-hidroven-grande-now'
  },
  {
    clave: 'logo_sia',
    archivoRelativo: 'logos/Logo_sia.gif',
    folder: 'intranet_hidroven/logos/apps',
    publicId: 'logo-sia'
  },
  {
    clave: 'default_link',
    archivoRelativo: 'default-link.png',
    folder: 'intranet_hidroven/logos/general',
    publicId: 'default-link'
  }
];

async function run() {
  const resultadoFinal = {};

  for (const item of LOGOS_ESTATICOS) {
    const rutaCompleta = path.join(CARPETA_PUBLIC_IMAGES, item.archivoRelativo);
    if (!fs.existsSync(rutaCompleta)) {
      console.warn(`[OMITIDO] No existe: ${rutaCompleta}`);
      continue;
    }

    const buffer = fs.readFileSync(rutaCompleta);
    const opciones = {
      folder: item.folder,
      public_id: item.publicId,
      overwrite: true
    };

    const subida = await subirBufferACloudinary(buffer, opciones);
    resultadoFinal[item.clave] = subida.url;
    console.log(`[OK] ${item.clave} -> ${subida.url}`);
  }

  console.log('\n--- COPIA ESTAS URLS EN TUS .EJS ---');
  console.log(JSON.stringify(resultadoFinal, null, 2));
  process.exit(0);
}

run().catch((err) => {
  console.error('Error migrando estáticos:', err);
  process.exit(1);
});