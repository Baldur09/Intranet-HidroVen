const express = require('express');
const router = express.Router();
const conexion = require('../conexion');
const { obtenerTasaBCV } = require('../services/dolarService');
const { verificarSesion, esAdmin } = require('../middlewares/authMiddleware');

function renderizarVistaEnlaces(res, slug, vistaEjs) {
    const queryPantalla = `SELECT Id, nombre, slug FROM pantallas WHERE slug = ? AND estado = 'Activo' LIMIT 1`;
    conexion.query(queryPantalla, [slug], (err, pantallas) => {
        if (err || pantallas.length === 0) {
            return res.redirect('/inicio');
        }

        const pantalla = pantallas[0];
        const queryContenido = `
            SELECT s.Id AS id_subdivision, s.nombre AS subdivision_nombre,
                   e.Id AS id_enlace, e.titulo, e.url, e.logo
            FROM subdivision s
            LEFT JOIN enlaces e ON e.id_subdivision = s.Id AND e.estado = 'Activo'
            WHERE s.id_pantalla = ? AND s.estado = 'Activo'
            ORDER BY s.Id ASC, e.Id ASC
        `;

        conexion.query(queryContenido, [pantalla.Id], (errSub, rows) => {
            if (errSub) {
                console.error(`Error al cargar contenido de ${slug}:`, errSub);
                return res.redirect('/inicio');
            }

            const mapaSubdivisiones = new Map();
            rows.forEach(row => {
                if (!mapaSubdivisiones.has(row.id_subdivision)) {
                    mapaSubdivisiones.set(row.id_subdivision, {
                        id: row.id_subdivision,
                        nombre: row.subdivision_nombre,
                        enlaces: []
                    });
                }
                if (row.id_enlace) {
                    mapaSubdivisiones.get(row.id_subdivision).enlaces.push({
                        id: row.id_enlace,
                        titulo: row.titulo,
                        url: row.url,
                        logo: row.logo
                    });
                }
            });

            res.render(vistaEjs, {
                pantalla,
                subdivisiones: Array.from(mapaSubdivisiones.values())
            });
        });
    });
}

function obtenerSubdivisionesActivasPorSlug(slug, callback) {
    const queryPantalla = `SELECT Id, nombre, slug FROM pantallas WHERE slug = ? AND estado = 'Activo' LIMIT 1`;
    conexion.query(queryPantalla, [slug], (err, pantallas) => {
        if (err || pantallas.length === 0) {
            return callback(err, { Id: null, nombre: 'Aplicaciones', slug }, []);
        }

        const pantalla = pantallas[0];
        const queryContenido = `
            SELECT s.Id AS id_subdivision, s.nombre AS subdivision_nombre,
                   e.Id AS id_enlace, e.titulo, e.url, e.logo
            FROM subdivision s
            LEFT JOIN enlaces e ON e.id_subdivision = s.Id AND e.estado = 'Activo'
            WHERE s.id_pantalla = ? AND s.estado = 'Activo'
            ORDER BY s.Id ASC, e.Id ASC
        `;

        conexion.query(queryContenido, [pantalla.Id], (errSub, rows) => {
            if (errSub) {
                return callback(errSub, pantalla, []);
            }

            const mapaSubdivisiones = new Map();
            rows.forEach(row => {
                if (!mapaSubdivisiones.has(row.id_subdivision)) {
                    mapaSubdivisiones.set(row.id_subdivision, {
                        id: row.id_subdivision,
                        nombre: row.subdivision_nombre,
                        enlaces: []
                    });
                }
                if (row.id_enlace) {
                    mapaSubdivisiones.get(row.id_subdivision).enlaces.push({
                        id: row.id_enlace,
                        titulo: row.titulo,
                        url: row.url,
                        logo: row.logo
                    });
                }
            });

            callback(null, pantalla, Array.from(mapaSubdivisiones.values()));
        });
    });
}

router.get('/inicio', verificarSesion, async (req, res) => {
    const tasaBCV = await obtenerTasaBCV();

    const queryCarrusel = `
        SELECT Id AS id, titulo, ubicacion, imagen
        FROM carrusel
        WHERE estado = 'Activo'
        ORDER BY Id ASC
    `;

    conexion.query(queryCarrusel, (err, slides) => {
        if (err) {
            console.error('Error al cargar slides del carrusel:', err);
            return res.render('Inicio', { slides: [], tasaBCV });
        }
        res.render('Inicio', { slides: slides || [], tasaBCV });
    });
});

// Rutas exclusivas de Administrador
router.get('/dashboard', verificarSesion, esAdmin, (req, res) => {
    const queryUsuariosActivos = `SELECT COUNT(*) AS total FROM usuario WHERE estado = 'Activo'`;
    const queryEnlacesActivos = `SELECT COUNT(*) AS total FROM enlaces WHERE estado = 'Activo'`;
    const queryCarruselActivos = `SELECT COUNT(*) AS total FROM carrusel WHERE estado = 'Activo'`;
    const queryDepartamentosActivos = `SELECT COUNT(*) AS total FROM departamentos WHERE estado = 'Activo'`;

    conexion.query(queryUsuariosActivos, (errUsr, resUsr) => {
        if (errUsr) {
            console.error('Error al obtener conteo de usuarios activos:', errUsr);
        }
        const usuariosActivos = (!errUsr && resUsr && resUsr.length > 0)
            ? Number(resUsr[0].total) || 0
            : 0;

        conexion.query(queryEnlacesActivos, (errEnl, resEnl) => {
            if (errEnl) {
                console.error('Error al obtener conteo de enlaces activos:', errEnl);
            }
            const enlacesActivos = (!errEnl && resEnl && resEnl.length > 0)
                ? Number(resEnl[0].total) || 0
                : 0;

            conexion.query(queryCarruselActivos, (errCar, resCar) => {
                if (errCar) {
                    console.error('Error al obtener conteo de carrusel activos:', errCar);
                }
                const carruselActivos = (!errCar && resCar && resCar.length > 0)
                    ? Number(resCar[0].total) || 0
                    : 0;

                conexion.query(queryDepartamentosActivos, (errDep, resDep) => {
                    if (errDep) {
                        console.error('Error al obtener conteo de departamentos activos:', errDep);
                    }
                    const departamentosActivos = (!errDep && resDep && resDep.length > 0)
                        ? Number(resDep[0].total) || 0
                        : 0;

                    res.render('dashboard', {
                        usuariosActivos,
                        enlacesActivos,
                        carruselActivos,
                        departamentosActivos
                    });
                });
            });
        });
    });
});

router.get('/gestion-carrusel', verificarSesion, esAdmin, (req, res) => {
    res.render('gestion-carrusel');
});

router.get('/usuarios', verificarSesion, esAdmin, (req, res) => {
    res.render('usuarios');
});

router.get('/gestion-enlaces', verificarSesion, esAdmin, (req, res) => {
    res.render('gestion-enlaces');
});

router.get('/gestion-departamentos', verificarSesion, esAdmin, (req, res) => {
    res.render('gestion-departamentos');
});

// Rutas para ambos roles (Administrador y Empleado)
router.get('/apps', verificarSesion, (req, res) => {
    obtenerSubdivisionesActivasPorSlug('apps', (err, pantalla, subdivisiones) => {
        if (err) {
            console.error('Error al cargar contenido de apps:', err);
        }
        res.render('apps', {
            pantalla,
            subdivisiones: subdivisiones || []
        });
    });
});

router.get('/bancos', verificarSesion, async (req, res) => {
    const tasaBCV = await obtenerTasaBCV();

    obtenerSubdivisionesActivasPorSlug('bancos', (err, pantalla, subdivisiones) => {
        if (err) {
            console.error('Error al cargar contenido de bancos:', err);
            return res.redirect('/inicio');
        }
        res.render('bancos', {
            pantalla,
            subdivisiones: subdivisiones || [],
            tasaBCV
        });
    });
});

router.get('/organismos', verificarSesion, (req, res) => {
    renderizarVistaEnlaces(res, 'organismos', 'organismos');
});
router.get('/universidades', verificarSesion, (req, res) => {
    renderizarVistaEnlaces(res, 'universidades', 'universidades');
});
router.get('/medios', verificarSesion, (req, res) => {
    renderizarVistaEnlaces(res, 'medios', 'medios');
});
router.get('/nosotros', verificarSesion, (req, res) => {
    res.render('nosotros');
});

router.get('/directorio', verificarSesion, (req, res) => {
    const query = `
        SELECT Id, nombre, extension
        FROM departamentos
        WHERE estado = 'Activo'
        ORDER BY (extension IS NULL OR TRIM(extension) = ''), CAST(extension AS UNSIGNED), extension ASC, nombre ASC
    `;

    conexion.query(query, (err, results) => {
        if (err) {
            console.error('Error al cargar directorio telefónico:', err);
            return res.render('directorio', { departamentos: [] });
        }
        res.render('directorio', { departamentos: results || [] });
    });
});

router.get('/perfil', verificarSesion, (req, res) => {
    res.render('perfil');
});

router.get('/partials/sidebar.ejs', verificarSesion, (req, res) => {
    res.render('partials/sidebar');
});

module.exports = router;