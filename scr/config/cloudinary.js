const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Sube un buffer de memoria (de Multer memoryStorage) a Cloudinary.
 * @param {Buffer} buffer - Contenido binario del archivo
 * @param {object} opciones - folder, public_id, overwrite, transformation, resource_type, etc.
 * @returns {Promise<{ url: string, publicId: string }>}
 */
function subirBufferACloudinary(buffer, opciones = {}) {
  return new Promise((resolve, reject) => {
    const {
      folder = 'intranet_hidroven',
      resource_type = 'image',
      ...restoOpciones
    } = opciones || {};

    const uploadOptions = {
      folder,
      resource_type,
      ...restoOpciones
    };

    const stream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, resultado) => {
        if (error) return reject(error);
        if (!resultado || !resultado.secure_url) {
          return reject(new Error('Cloudinary no devolvió una URL segura válida.'));
        }
        return resolve({
          url: resultado.secure_url,
          publicId: resultado.public_id
        });
      }
    );

    stream.end(buffer);
  });
}

/**
 * Elimina un recurso en Cloudinary usando su public_id.
 * @param {string|null|undefined} publicId
 */
async function eliminarDeCloudinary(publicId) {
  if (!publicId || typeof publicId !== 'string') return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (error) {
    console.error('Error al eliminar imagen en Cloudinary:', error);
  }
}

module.exports = {
  cloudinary,
  subirBufferACloudinary,
  eliminarDeCloudinary
};