const express = require('express');
const router = express.Router();
const conexion = require('../conexion');
const { verificarSesion, esAdmin } = require('../middlewares/authMiddleware');
const bcrypt = require('bcrypt');
const multer = require('multer');
const { subirBufferACloudinary, eliminarDeCloudinary } = require('../config/cloudinary');
const {
    CLAVE_POR_DEFECTO,
    validarCedulaVE,
    validarTelefonoVE,
    validarPasswordSegura,
    validarCorreoOpcional
} = require('../utils/validators');

router.post('/actualizar-clave-inicial', async (req, res) => {
    const { userId, nuevaPassword, confirmarPassword } = req.body;

    if (!userId) {
        return res.status(400).json({ success: false, message: 'Usuario no identificado para el cambio de clave.' });
    }

    if (nuevaPassword !== confirmarPassword) {
        return res.status(400).json({ success: false, message: 'Las contraseñas no coinciden.' });
    }

    const validacionPass = validarPasswordSegura(nuevaPassword, { permitirPorDefecto: false });
    if (!validacionPass.ok) {
        return res.status(400).json({ success: false, message: validacionPass.message });
    }

    try {
        const hashedPassword = await bcrypt.hash(validacionPass.value, 10);
        const query = `UPDATE usuario SET password = ?, cambiar_password = 0 WHERE Id = ?`;

        conexion.query(query, [hashedPassword, userId], (err) => {
            if (err) {
                console.error('Error al actualizar clave inicial:', err);
                return res.status(500).json({ success: false, message: 'Error al actualizar la contraseña.' });
            }
            return res.json({
                success: true,
                message: 'Contraseña actualizada con éxito. Por favor, inicie sesión nuevamente.'
            });
        });
    } catch (error) {
        console.error('Error interno en actualizar-clave-inicial:', error);
        return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

// =========================================================================
// MÓDULO DE GESTIÓN DE DEPARTAMENTOS
// =========================================================================

// 1. OBTENER DEPARTAMENTOS (GET) - activos por defecto, o todos con ?todos=1
router.get('/departamentos', verificarSesion, (req, res) => {
    const incluirTodos = req.query.todos === '1';
    const query = incluirTodos
        ? `SELECT Id, nombre, extension, estado, creado_en
           FROM departamentos
           ORDER BY (extension IS NULL), CAST(extension AS UNSIGNED), extension ASC, nombre ASC`
        : `SELECT Id, nombre, extension, estado
           FROM departamentos
           WHERE estado = 'Activo'
           ORDER BY (extension IS NULL), CAST(extension AS UNSIGNED), extension ASC, nombre ASC`;

    conexion.query(query, (err, results) => {
        if (err) {
            console.error('Error al obtener departamentos:', err);
            return res.status(500).json({ success: false, message: 'Error en el servidor' });
        }
        res.json({ success: true, departamentos: results });
    });
});

// Alias compatible para selects existentes
router.get('/gerencias', verificarSesion, (req, res) => {
    const query = `SELECT Id, nombre, extension FROM departamentos WHERE estado = 'Activo' ORDER BY nombre ASC`;
    conexion.query(query, (err, results) => {
        if (err) {
            console.error('Error al obtener departamentos/gerencias:', err);
            return res.status(500).json({ success: false, message: 'Error en el servidor' });
        }
        res.json({ success: true, gerencias: results, departamentos: results });
    });
});

// CREAR DEPARTAMENTO (POST) - extensión opcional
router.post('/departamentos', verificarSesion, esAdmin, (req, res) => {
    const nombreLimpio = String(req.body.nombre || '').trim();
    const extensionCruda = String(req.body.extension || '').trim();
    const extensionLimpia = extensionCruda === '' ? null : extensionCruda;
    const estadoValido = req.body.estado === 'Inactivo' ? 'Inactivo' : 'Activo';

    if (!nombreLimpio) {
        return res.status(400).json({ success: false, message: 'El nombre del departamento es obligatorio.' });
    }

    const query = `INSERT INTO departamentos (nombre, extension, estado) VALUES (?, ?, ?)`;
    conexion.query(query, [nombreLimpio, extensionLimpia, estadoValido], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ success: false, message: 'Ya existe un departamento registrado con ese nombre.' });
            }
            console.error('Error al crear departamento:', err);
            return res.status(500).json({ success: false, message: 'Error al guardar el departamento.' });
        }
        res.json({ success: true, message: 'Departamento registrado exitosamente.', id: result.insertId });
    });
});

// EDITAR DEPARTAMENTO (PUT) - extensión opcional
router.put('/departamentos/:id', verificarSesion, esAdmin, (req, res) => {
    const { id } = req.params;
    const nombreLimpio = String(req.body.nombre || '').trim();
    const extensionCruda = String(req.body.extension || '').trim();
    const extensionLimpia = extensionCruda === '' ? null : extensionCruda;
    const estadoValido = req.body.estado === 'Inactivo' ? 'Inactivo' : 'Activo';

    if (!nombreLimpio) {
        return res.status(400).json({ success: false, message: 'El nombre del departamento es obligatorio.' });
    }

    const query = `UPDATE departamentos SET nombre = ?, extension = ?, estado = ? WHERE Id = ?`;
    conexion.query(query, [nombreLimpio, extensionLimpia, estadoValido, id], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ success: false, message: 'Ya existe otro departamento con ese nombre.' });
            }
            console.error('Error al actualizar departamento:', err);
            return res.status(500).json({ success: false, message: 'Error al actualizar el departamento.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'El departamento indicado no existe.' });
        }
        res.json({ success: true, message: 'Departamento actualizado correctamente.' });
    });
});

// DESACTIVAR / BAJA LÓGICA DE DEPARTAMENTO (PATCH)
router.patch('/departamentos/:id/baja', verificarSesion, esAdmin, (req, res) => {
    const { id } = req.params;
    const estadoValido = req.body.estado === 'Activo' ? 'Activo' : 'Inactivo';

    const query = `UPDATE departamentos SET estado = ? WHERE Id = ?`;
    conexion.query(query, [estadoValido, id], (err, result) => {
        if (err) {
            console.error('Error al cambiar estado de departamento:', err);
            return res.status(500).json({ success: false, message: 'Error al cambiar el estado del departamento.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'El departamento no fue encontrado.' });
        }
        res.json({
            success: true,
            message: estadoValido === 'Inactivo'
                ? 'Departamento desactivado exitosamente.'
                : 'Departamento activado exitosamente.'
        });
    });
});

// =========================================================================
// MÓDULO DE GESTIÓN DE USUARIOS
// =========================================================================

// 2. OBTENER TODOS LOS USUARIOS (GET)
router.get('/usuarios', verificarSesion, (req, res) => {
    const query = `
        SELECT u.Id as id, u.cedula, u.correo, u.estado,
               r.nombre as rol, r.Id as id_rol,
               i.nombres, i.apellidos, i.telefono,
               COALESCE(d.Id, g.Id) as id_departamento,
               COALESCE(d.nombre, g.nombre) as departamento,
               d.extension as extension_departamento,
               COALESCE(d.Id, g.Id) as id_gerencia,
               COALESCE(d.nombre, g.nombre) as gerencia
        FROM usuario u
        INNER JOIN info_usuario i ON u.Id = i.id_usuario
        LEFT JOIN departamentos d ON i.id_departamento = d.Id
        LEFT JOIN gerencia g ON i.id_gerencia = g.Id
        INNER JOIN rol r ON i.id_rol = r.Id
        ORDER BY u.Id DESC
    `;
    conexion.query(query, (err, results) => {
        if (err) {
            console.error('Error al obtener usuarios:', err);
            return res.status(500).json({ success: false, message: 'Error en el servidor' });
        }
        res.json({ success: true, usuarios: results });
    });
});

// NUEVA RUTA PARA CARGAR LOS ROLES DINÁMICAMENTE
router.get('/roles', verificarSesion, (req, res) => {
    const query = `SELECT Id, nombre FROM rol WHERE estado = 'Activo'`;
    conexion.query(query, (err, results) => {
        if (err) {
            console.error('Error al obtener roles:', err);
            return res.status(500).json({ success: false, message: 'Error en el servidor' });
        }
        res.json({ success: true, roles: results });
    });
});

// 3. CREAR USUARIO (POST)
router.post('/usuarios', verificarSesion, esAdmin, async (req, res) => {
    const { nombres, apellidos, cedula, correo, telefono, id_departamento, id_gerencia, id_rol, password } = req.body;
    const departamentoId = id_departamento ?? id_gerencia;

    const nombresLimpios = String(nombres || '').trim();
    const apellidosLimpios = String(apellidos || '').trim();

    if (!nombresLimpios) {
        return res.status(400).json({ success: false, message: 'El campo de nombres es obligatorio.' });
    }
    if (!apellidosLimpios) {
        return res.status(400).json({ success: false, message: 'El campo de apellidos es obligatorio.' });
    }

    const validacionCedula = validarCedulaVE(cedula);
    if (!validacionCedula.ok) {
        return res.status(400).json({ success: false, message: validacionCedula.message });
    }

    const validacionCorreo = validarCorreoOpcional(correo);
    if (!validacionCorreo.ok) {
        return res.status(400).json({ success: false, message: validacionCorreo.message });
    }

    const validacionTelefono = validarTelefonoVE(telefono);
    if (!validacionTelefono.ok) {
        return res.status(400).json({ success: false, message: validacionTelefono.message });
    }

    if (!departamentoId || Number.isNaN(Number(departamentoId))) {
        return res.status(400).json({ success: false, message: 'Debe seleccionar un departamento válido.' });
    }

    if (!id_rol || Number.isNaN(Number(id_rol))) {
        return res.status(400).json({ success: false, message: 'Debe seleccionar un rol válido.' });
    }

    const esClavePorDefecto = password === CLAVE_POR_DEFECTO;
    const validacionPass = validarPasswordSegura(password, { permitirPorDefecto: true });
    if (!validacionPass.ok) {
        return res.status(400).json({ success: false, message: validacionPass.message });
    }

    const cedulaLimpia = validacionCedula.value;
    const correoLimpio = validacionCorreo.value;
    const telefonoLimpio = validacionTelefono.value;

    conexion.query('SELECT Id FROM usuario WHERE cedula = ? LIMIT 1', [cedulaLimpia], async (errDup, rowsDup) => {
        if (errDup) {
            console.error('Error al verificar cédula duplicada:', errDup);
            return res.status(500).json({ success: false, message: 'Error interno al verificar la cédula.' });
        }

        if (rowsDup.length > 0) {
            return res.status(400).json({ success: false, message: 'Ya existe un usuario registrado con esa cédula.' });
        }

        let hashedPassword;
        try {
            hashedPassword = await bcrypt.hash(validacionPass.value, 10);
        } catch (error) {
            console.error('Error en el servidor:', error);
            return res.status(500).json({ success: false, message: 'Error interno del servidor al cifrar la contraseña.' });
        }

        const cambiarPasswordVal = esClavePorDefecto ? 1 : 0;

        const ejecutarInsercionUsuario = () => {
            const queryUsuario = `
                INSERT INTO usuario (cedula, correo, password, estado, cambiar_password) 
                VALUES (?, ?, ?, 'Activo', ?)
            `;

            conexion.query(queryUsuario, [cedulaLimpia, correoLimpio, hashedPassword, cambiarPasswordVal], (err, resultadoUsuario) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        const detalle = String(err.sqlMessage || err.message || '').toLowerCase();
                        if (detalle.includes('correo')) {
                            return res.status(400).json({ success: false, message: 'El correo electrónico ya está en uso.' });
                        }
                        return res.status(400).json({ success: false, message: 'La cédula o el correo electrónico ya están registrados.' });
                    }
                    console.error('Error al insertar en usuario:', err);
                    return res.status(500).json({
                        success: false,
                        message: `Error al registrar credenciales (${err.code || 'BD'}).`
                    });
                }

                const id_usuario = resultadoUsuario.insertId;
                const queryInfo = `
                    INSERT INTO info_usuario (id_usuario, nombres, apellidos, telefono, id_departamento, id_gerencia, id_rol) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `;

                conexion.query(
                    queryInfo,
                    [
                        id_usuario,
                        nombresLimpios,
                        apellidosLimpios,
                        telefonoLimpio,
                        Number(departamentoId),
                        Number(id_gerencia || 1),
                        Number(id_rol)
                    ],
                    (errInfo) => {
                        if (errInfo) {
                            console.error('Error al insertar en info_usuario:', errInfo);
                            return res.status(500).json({ success: false, message: 'Error al registrar datos personales del usuario.' });
                        }
                        return res.json({ success: true, message: 'Usuario creado exitosamente.' });
                    }
                );
            });
        };

        if (correoLimpio) {
            conexion.query('SELECT Id FROM usuario WHERE correo = ? LIMIT 1', [correoLimpio], (errCorreo, rowsCorreo) => {
                if (errCorreo) {
                    console.error('Error al verificar correo duplicado:', errCorreo);
                    return res.status(500).json({ success: false, message: 'Error interno al verificar el correo electrónico.' });
                }
                if (rowsCorreo.length > 0) {
                    return res.status(400).json({ success: false, message: 'El correo electrónico ya está en uso.' });
                }
                ejecutarInsercionUsuario();
            });
        } else {
            ejecutarInsercionUsuario();
        }
    });
});

// 4. ACTUALIZAR USUARIO (PUT)
router.put('/usuarios/:id', verificarSesion, esAdmin, async (req, res) => {
    const { id } = req.params;
    const { nombres, apellidos, cedula, correo, telefono, id_departamento, id_gerencia, id_rol, estado, password } = req.body;
    const departamentoId = id_departamento ?? id_gerencia;

    const nombresLimpios = String(nombres || '').trim();
    const apellidosLimpios = String(apellidos || '').trim();

    if (!nombresLimpios) {
        return res.status(400).json({ success: false, message: 'El campo de nombres es obligatorio.' });
    }
    if (!apellidosLimpios) {
        return res.status(400).json({ success: false, message: 'El campo de apellidos es obligatorio.' });
    }

    const validacionCedula = validarCedulaVE(cedula);
    if (!validacionCedula.ok) {
        return res.status(400).json({ success: false, message: validacionCedula.message });
    }

    const validacionCorreo = validarCorreoOpcional(correo);
    if (!validacionCorreo.ok) {
        return res.status(400).json({ success: false, message: validacionCorreo.message });
    }

    const validacionTelefono = validarTelefonoVE(telefono);
    if (!validacionTelefono.ok) {
        return res.status(400).json({ success: false, message: validacionTelefono.message });
    }

    if (!departamentoId || Number.isNaN(Number(departamentoId))) {
        return res.status(400).json({ success: false, message: 'Debe seleccionar un departamento válido.' });
    }

    if (!id_rol || Number.isNaN(Number(id_rol))) {
        return res.status(400).json({ success: false, message: 'Debe seleccionar un rol válido.' });
    }

    const estadoValido = estado === 'Inactivo' ? 'Inactivo' : (estado === 'Activo' ? 'Activo' : null);
    if (!estadoValido) {
        return res.status(400).json({ success: false, message: 'El estado de la cuenta no es válido.' });
    }

    const cedulaLimpia = validacionCedula.value;
    const correoLimpio = validacionCorreo.value;
    const telefonoLimpio = validacionTelefono.value;

    let validacionPass = null;
    let esClavePorDefecto = false;

    if (password !== undefined && password !== null && String(password).trim() !== '') {
        esClavePorDefecto = password === CLAVE_POR_DEFECTO;
        validacionPass = validarPasswordSegura(password, { permitirPorDefecto: true });
        if (!validacionPass.ok) {
            return res.status(400).json({ success: false, message: validacionPass.message });
        }
    }

    conexion.query('SELECT Id FROM usuario WHERE cedula = ? AND Id != ? LIMIT 1', [cedulaLimpia, id], async (errDup, rowsDup) => {
        if (errDup) {
            console.error('Error al verificar cédula duplicada en edición:', errDup);
            return res.status(500).json({ success: false, message: 'Error interno al verificar la cédula.' });
        }

        if (rowsDup.length > 0) {
            return res.status(400).json({ success: false, message: 'Esa cédula ya pertenece a otro usuario registrado.' });
        }

        let queryUsuario;
        let paramsUsuario;

        try {
            if (validacionPass && validacionPass.ok) {
                const hashedPassword = await bcrypt.hash(validacionPass.value, 10);
                const cambiarPasswordVal = esClavePorDefecto ? 1 : 0;

                queryUsuario = `
                    UPDATE usuario 
                    SET cedula = ?, correo = ?, estado = ?, password = ?, cambiar_password = ? 
                    WHERE Id = ?
                `;
                paramsUsuario = [cedulaLimpia, correoLimpio, estadoValido, hashedPassword, cambiarPasswordVal, id];
            } else {
                queryUsuario = `
                    UPDATE usuario 
                    SET cedula = ?, correo = ?, estado = ? 
                    WHERE Id = ?
                `;
                paramsUsuario = [cedulaLimpia, correoLimpio, estadoValido, id];
            }
        } catch (error) {
            console.error('Error interno al actualizar usuario:', error);
            return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
        }

        const ejecutarActualizacionUsuario = () => {
            conexion.query(queryUsuario, paramsUsuario, (err) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        const detalle = String(err.sqlMessage || err.message || '').toLowerCase();
                        if (detalle.includes('correo')) {
                            return res.status(400).json({ success: false, message: 'El correo electrónico ya está en uso.' });
                        }
                        return res.status(400).json({ success: false, message: 'La cédula o el correo ya pertenecen a otro usuario.' });
                    }
                    console.error('Error al actualizar usuario:', err);
                    return res.status(500).json({
                        success: false,
                        message: `Error al actualizar credenciales (${err.code || 'BD'}).`
                    });
                }

                const queryInfo = `
                    UPDATE info_usuario 
                    SET nombres = ?, apellidos = ?, telefono = ?, id_departamento = ?, id_rol = ? 
                    WHERE id_usuario = ?
                `;

                conexion.query(
                    queryInfo,
                    [nombresLimpios, apellidosLimpios, telefonoLimpio, Number(departamentoId), Number(id_rol), id],
                    (errInfo) => {
                        if (errInfo) {
                            console.error('Error al actualizar info_usuario:', errInfo);
                            return res.status(500).json({ success: false, message: 'Error al actualizar información personal' });
                        }
                        return res.json({ success: true, message: 'Usuario actualizado correctamente.' });
                    }
                );
            });
        };

        if (correoLimpio) {
            conexion.query('SELECT Id FROM usuario WHERE correo = ? AND Id != ? LIMIT 1', [correoLimpio, id], (errCorreo, rowsCorreo) => {
                if (errCorreo) {
                    console.error('Error al verificar correo duplicado en edición:', errCorreo);
                    return res.status(500).json({ success: false, message: 'Error interno al verificar el correo electrónico.' });
                }
                if (rowsCorreo.length > 0) {
                    return res.status(400).json({ success: false, message: 'El correo electrónico ya está en uso.' });
                }
                ejecutarActualizacionUsuario();
            });
        } else {
            ejecutarActualizacionUsuario();
        }
    });
});

// 5. DESACTIVAR / BAJA LÓGICA (PATCH)
router.patch('/usuarios/:id/baja', verificarSesion, esAdmin, (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    const query = `UPDATE usuario SET estado = ? WHERE Id = ?`;
    conexion.query(query, [estado || 'Inactivo', id], (err) => {
        if (err) {
            console.error('Error al dar de baja:', err);
            return res.status(500).json({ success: false, message: 'Error al cambiar estado del usuario.' });
        }
        res.json({ success: true, message: 'Usuario dado de baja exitosamente.' });
    });
});

// 6. OBTENER DATOS DEL PERFIL DEL USUARIO LOGUEADO (GET)
router.get('/perfil', verificarSesion, (req, res) => {
    const userId = req.session.user.id || req.session.user.Id;

    const query = `
        SELECT u.Id as id, u.cedula, u.correo,
               i.nombres, i.apellidos, i.telefono,
               COALESCE(d.nombre, g.nombre) as departamento,
               COALESCE(d.nombre, g.nombre) as gerencia,
               r.nombre as rol
        FROM usuario u
        INNER JOIN info_usuario i ON u.Id = i.id_usuario
        LEFT JOIN departamentos d ON i.id_departamento = d.Id
        LEFT JOIN gerencia g ON i.id_gerencia = g.Id
        INNER JOIN rol r ON i.id_rol = r.Id
        WHERE u.Id = ?
    `;

    conexion.query(query, [userId], (err, results) => {
        if (err || results.length === 0) {
            console.error('Error al obtener datos del perfil:', err);
            return res.status(500).json({ success: false, message: 'No se pudo cargar la información del perfil.' });
        }
        res.json({ success: true, perfil: results[0] });
    });
});

// 7. CAMBIAR CONTRASEÑA DEL PERFIL (PUT)
router.put('/perfil/password', verificarSesion, (req, res) => {
    const userId = req.session.user.id || req.session.user.Id;
    const { actualPassword, nuevaPassword } = req.body;

    if (!actualPassword || !nuevaPassword) {
        return res.status(400).json({ success: false, message: 'Todos los campos son obligatorios.' });
    }

    const validacionPass = validarPasswordSegura(nuevaPassword, { permitirPorDefecto: false });
    if (!validacionPass.ok) {
        return res.status(400).json({ success: false, message: validacionPass.message });
    }

    const queryBuscar = `SELECT password FROM usuario WHERE Id = ?`;
    conexion.query(queryBuscar, [userId], async (err, results) => {
        if (err || results.length === 0) {
            return res.status(500).json({ success: false, message: 'Error al verificar el usuario.' });
        }

        try {
            const passwordHashBD = results[0].password;
            const coincide = await bcrypt.compare(actualPassword, passwordHashBD);

            if (!coincide) {
                return res.status(401).json({ success: false, message: 'La contraseña actual es incorrecta.' });
            }

            const nuevoHash = await bcrypt.hash(validacionPass.value, 10);
            const queryActualizar = `UPDATE usuario SET password = ?, cambiar_password = 0 WHERE Id = ?`;

            conexion.query(queryActualizar, [nuevoHash, userId], (errUpdate) => {
                if (errUpdate) {
                    console.error('Error al actualizar contraseña:', errUpdate);
                    return res.status(500).json({ success: false, message: 'Error al guardar la nueva contraseña.' });
                }
                res.json({ success: true, message: 'Contraseña actualizada con éxito.' });
            });
        } catch (error) {
            console.error('Error en bcrypt:', error);
            res.status(500).json({ success: false, message: 'Error interno al procesar la contraseña.' });
        }
    });
});

// =========================================================================
// MÓDULO DE GESTIÓN DE ENLACES, PANTALLAS Y SUBDIVISIONES (CLOUDINARY)
// =========================================================================

const uploadLogo = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const permitidos = /jpeg|jpg|png|webp|svg|ico/;
        const extOk = permitidos.test((file.originalname || '').toLowerCase());
        const mimeOk = permitidos.test((file.mimetype || '').toLowerCase());
        if (extOk || mimeOk) {
            return cb(null, true);
        }
        cb(new Error('Solo se permiten archivos de imagen (PNG, JPG, WEBP, SVG, ICO).'));
    }
});

function extraerDominioBase(hostname) {
    const limpio = hostname.replace(/^www\./i, '');
    const partes = limpio.split('.');
    const tldsCompuestos = ['gob', 'gov', 'com', 'org', 'edu', 'net', 'mil'];

    if (partes.length > 2) {
        const penultima = partes[partes.length - 2].toLowerCase();
        if (tldsCompuestos.includes(penultima) && partes.length > 3) {
            return partes.slice(-3).join('.');
        }
        if (!tldsCompuestos.includes(penultima)) {
            return partes.slice(-2).join('.');
        }
    }
    return limpio;
}

function construirUrlLogoAutomatico(dominioBase) {
    const googleFavicon = encodeURIComponent(`https://www.google.com/s2/favicons?domain=${dominioBase}&sz=128`);
    return `https://unavatar.io/${dominioBase}?fallback=${googleFavicon}`;
}

function resolverLogoAutomatico(url, logoIngresado) {
    if (logoIngresado && logoIngresado.trim() !== '') {
        return logoIngresado.trim();
    }
    try {
        const hostname = new URL(url).hostname;
        const dominioBase = extraerDominioBase(hostname);
        return construirUrlLogoAutomatico(dominioBase);
    } catch (e) {
        return '/images/default-link.png';
    }
}

function formatearUrlDestino(urlCruda) {
    const limpia = String(urlCruda || '').trim();
    if (!limpia) return '';
    if (limpia.startsWith('/') && !limpia.startsWith('//')) {
        return limpia;
    }
    if (/^https?:\/\//i.test(limpia)) {
        return limpia;
    }
    const esIpOLocal = /^(localhost|\d{1,3}(\.\d{1,3}){3})(:|\/|$)/i.test(limpia);
    return `${esIpOLocal ? 'http' : 'https'}://${limpia}`;
}

function normalizarSegmentoCarpeta(valor) {
    return String(valor || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function obtenerCarpetaLogoPorSubdivision(idSubdivision) {
    return new Promise((resolve) => {
        const carpetaBase = 'intranet_hidroven/logos';
        if (!idSubdivision || Number.isNaN(Number(idSubdivision))) {
            return resolve(`${carpetaBase}/general`);
        }

        const query = `
            SELECT p.slug, p.nombre
            FROM subdivision s
            INNER JOIN pantallas p ON s.id_pantalla = p.Id
            WHERE s.Id = ?
            LIMIT 1
        `;

        conexion.query(query, [Number(idSubdivision)], (err, rows) => {
            if (err || !rows || rows.length === 0) {
                return resolve(`${carpetaBase}/general`);
            }
            const segmento = normalizarSegmentoCarpeta(rows[0].slug || rows[0].nombre);
            resolve(`${carpetaBase}/${segmento || 'general'}`);
        });
    });
}

// 8. OBTENER PANTALLAS (GET)
router.get('/pantallas', verificarSesion, (req, res) => {
    const query = `SELECT Id, nombre, slug, estado FROM pantallas ORDER BY Id ASC`;
    conexion.query(query, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Error al cargar pantallas' });
        res.json({ success: true, pantallas: results });
    });
});

// 9. OBTENER SUBDIVISIONES (GET)
router.get('/subdivisiones', verificarSesion, (req, res) => {
    const query = `
        SELECT s.Id, s.id_pantalla, s.nombre, s.estado, p.nombre AS pantalla_nombre
        FROM subdivision s
        INNER JOIN pantallas p ON s.id_pantalla = p.Id
        ORDER BY p.Id ASC, s.Id ASC
    `;
    conexion.query(query, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Error al cargar subdivisiones' });
        res.json({ success: true, subdivisiones: results });
    });
});

// 10. CREAR SUBDIVISIÓN (POST)
router.post('/subdivisiones', verificarSesion, esAdmin, (req, res) => {
    const { id_pantalla, nombre } = req.body;
    if (!id_pantalla || !nombre || nombre.trim() === '') {
        return res.status(400).json({ success: false, message: 'La pantalla y el nombre de la subdivisión son obligatorios.' });
    }
    const query = `INSERT INTO subdivision (id_pantalla, nombre, estado) VALUES (?, ?, 'Activo')`;
    conexion.query(query, [Number(id_pantalla), nombre.trim()], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: 'Error al crear la subdivisión.' });
        res.json({ success: true, message: 'Subdivisión creada exitosamente.', id: result.insertId });
    });
});

// 11. OBTENER ENLACES (GET)
router.get('/enlaces', verificarSesion, (req, res) => {
    const query = `
        SELECT e.Id AS id, e.titulo, e.url, e.logo, e.logo_public_id, e.estado, e.id_subdivision,
               s.nombre AS subdivision, s.id_pantalla,
               p.nombre AS pantalla, p.slug AS pantalla_slug
        FROM enlaces e
        INNER JOIN subdivision s ON e.id_subdivision = s.Id
        INNER JOIN pantallas p ON s.id_pantalla = p.Id
        ORDER BY e.Id DESC
    `;
    conexion.query(query, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Error al cargar los enlaces.' });
        res.json({ success: true, enlaces: results });
    });
});

// 12. CREAR ENLACE (POST con Cloudinary en subcarpeta por pantalla)
router.post('/enlaces', verificarSesion, esAdmin, (req, res) => {
    uploadLogo.single('logoArchivo')(req, res, async (errUpload) => {
        if (errUpload) {
            return res.status(400).json({ success: false, message: errUpload.message || 'Error al subir el logo.' });
        }

        try {
            const { titulo, url, logo, id_subdivision } = req.body;
            if (!titulo || !url || !id_subdivision) {
                return res.status(400).json({ success: false, message: 'Título, URL y subdivisión son obligatorios.' });
            }

            const urlFormateada = formatearUrlDestino(url);
            let logoFinal = '';
            let logoPublicId = null;

            if (req.file) {
                const carpetaLogo = await obtenerCarpetaLogoPorSubdivision(id_subdivision);
                const subida = await subirBufferACloudinary(req.file.buffer, {
                    folder: carpetaLogo
                });
                logoFinal = subida.url;
                logoPublicId = subida.publicId;
            } else {
                logoFinal = resolverLogoAutomatico(urlFormateada, logo);
            }

            const query = `INSERT INTO enlaces (titulo, url, logo, logo_public_id, estado, id_subdivision) VALUES (?, ?, ?, ?, 'Activo', ?)`;
            conexion.query(query, [titulo.trim(), urlFormateada, logoFinal, logoPublicId, Number(id_subdivision)], async (err) => {
                if (err) {
                    if (logoPublicId) await eliminarDeCloudinary(logoPublicId);
                    return res.status(500).json({ success: false, message: 'Error al guardar el enlace.' });
                }
                res.json({ success: true, message: 'Enlace registrado exitosamente.' });
            });
        } catch (error) {
            console.error('Error POST /api/enlaces:', error);
            res.status(500).json({ success: false, message: 'Error al procesar el logo en Cloudinary.' });
        }
    });
});

// 13. ACTUALIZAR ENLACE (PUT con Cloudinary en subcarpeta por pantalla)
router.put('/enlaces/:id', verificarSesion, esAdmin, (req, res) => {
    uploadLogo.single('logoArchivo')(req, res, async (errUpload) => {
        if (errUpload) {
            return res.status(400).json({ success: false, message: errUpload.message || 'Error al subir el logo.' });
        }

        try {
            const { id } = req.params;
            const { titulo, url, logo, id_subdivision, estado, logoActual } = req.body;
            if (!titulo || !url || !id_subdivision) {
                return res.status(400).json({ success: false, message: 'Todos los campos obligatorios deben completarse.' });
            }

            conexion.query(`SELECT logo, logo_public_id FROM enlaces WHERE Id = ?`, [id], async (errSelect, rows) => {
                if (errSelect || rows.length === 0) {
                    return res.status(404).json({ success: false, message: 'El enlace indicado no existe.' });
                }

                const actual = rows[0];
                const urlFormateada = formatearUrlDestino(url);
                let logoFinal = actual.logo;
                let logoPublicIdFinal = actual.logo_public_id;
                let nuevoPublicIdSubido = null;

                if (req.file) {
                    const carpetaLogo = await obtenerCarpetaLogoPorSubdivision(id_subdivision);
                    const subida = await subirBufferACloudinary(req.file.buffer, {
                        folder: carpetaLogo
                    });
                    logoFinal = subida.url;
                    logoPublicIdFinal = subida.publicId;
                    nuevoPublicIdSubido = subida.publicId;
                } else if (logo && logo.trim() !== '') {
                    logoFinal = logo.trim();
                    if (actual.logo_public_id && logoFinal !== actual.logo) {
                        logoPublicIdFinal = null;
                    }
                } else if (logoActual && logoActual.trim() !== '') {
                    logoFinal = logoActual.trim();
                } else {
                    logoFinal = resolverLogoAutomatico(urlFormateada, '');
                    if (actual.logo_public_id) {
                        logoPublicIdFinal = null;
                    }
                }

                const query = `UPDATE enlaces SET titulo = ?, url = ?, logo = ?, logo_public_id = ?, estado = ?, id_subdivision = ? WHERE Id = ?`;
                conexion.query(
                    query,
                    [titulo.trim(), urlFormateada, logoFinal, logoPublicIdFinal, estado || 'Activo', Number(id_subdivision), id],
                    async (err) => {
                        if (err) {
                            if (nuevoPublicIdSubido) await eliminarDeCloudinary(nuevoPublicIdSubido);
                            return res.status(500).json({ success: false, message: 'Error al actualizar el enlace.' });
                        }

                        if (actual.logo_public_id && actual.logo_public_id !== logoPublicIdFinal) {
                            await eliminarDeCloudinary(actual.logo_public_id);
                        }

                        res.json({ success: true, message: 'Enlace actualizado correctamente.' });
                    }
                );
            });
        } catch (error) {
            console.error('Error PUT /api/enlaces/:id:', error);
            res.status(500).json({ success: false, message: 'Error al actualizar el logo en Cloudinary.' });
        }
    });
});

// 14. CAMBIAR ESTADO DE ENLACE (PATCH)
router.patch('/enlaces/:id/estado', verificarSesion, esAdmin, (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;
    const query = `UPDATE enlaces SET estado = ? WHERE Id = ?`;
    conexion.query(query, [estado || 'Inactivo', id], (err) => {
        if (err) return res.status(500).json({ success: false, message: 'Error al cambiar el estado.' });
        res.json({ success: true, message: `Enlace marcado como ${estado || 'Inactivo'}.` });
    });
});

// =========================================================================
// MÓDULO DE GESTIÓN DE CARRUSEL DE FOTOS (CLOUDINARY)
// =========================================================================

const uploadCarrusel = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const permitidos = /\/(jpeg|jpg|png|webp)$/i;
        const extOk = /\.(jpeg|jpg|png|webp)$/i.test(file.originalname || '');
        const mimeOk = permitidos.test((file.mimetype || '').toLowerCase());
        if (extOk || mimeOk) {
            return cb(null, true);
        }
        cb(new Error('Solo se permiten imágenes JPG, JPEG, PNG o WEBP para el carrusel.'));
    }
});

// 15. OBTENER FOTOS DEL CARRUSEL (GET)
router.get('/carrusel', verificarSesion, (req, res) => {
    const query = `
        SELECT Id AS id, titulo, ubicacion, imagen, imagen_public_id, estado, creado_en
        FROM carrusel
        ORDER BY Id ASC
    `;
    conexion.query(query, (err, results) => {
        if (err) {
            console.error('Error al cargar el carrusel:', err);
            return res.status(500).json({ success: false, message: 'Error al cargar las fotos del carrusel.' });
        }
        res.json({ success: true, slides: results });
    });
});

// 16. CREAR FOTO EN CARRUSEL (POST con Cloudinary)
router.post('/carrusel', verificarSesion, esAdmin, (req, res) => {
    uploadCarrusel.single('imagenArchivo')(req, res, async (errUpload) => {
        if (errUpload) {
            return res.status(400).json({ success: false, message: errUpload.message || 'Error al subir la imagen.' });
        }

        try {
            const { titulo, ubicacion, estado } = req.body;
            if (!titulo || !titulo.trim() || !ubicacion || !ubicacion.trim()) {
                return res.status(400).json({ success: false, message: 'El título y la ubicación son obligatorios.' });
            }

            if (!req.file) {
                return res.status(400).json({ success: false, message: 'Debes seleccionar una foto desde tu PC.' });
            }

            const subida = await subirBufferACloudinary(req.file.buffer, {
                folder: 'intranet_hidroven/carrusel'
            });
            const estadoValido = estado === 'Inactivo' ? 'Inactivo' : 'Activo';

            const query = `INSERT INTO carrusel (titulo, ubicacion, imagen, imagen_public_id, estado) VALUES (?, ?, ?, ?, ?)`;
            conexion.query(query, [titulo.trim(), ubicacion.trim(), subida.url, subida.publicId, estadoValido], async (err, result) => {
                if (err) {
                    await eliminarDeCloudinary(subida.publicId);
                    console.error('Error al guardar foto en carrusel:', err);
                    return res.status(500).json({ success: false, message: 'Error al guardar la foto en la base de datos.' });
                }
                res.json({ success: true, message: 'Foto agregada al carrusel exitosamente.', id: result.insertId });
            });
        } catch (error) {
            console.error('Error POST /api/carrusel:', error);
            res.status(500).json({ success: false, message: 'Error al subir la foto a Cloudinary.' });
        }
    });
});

// 17. ACTUALIZAR FOTO DEL CARRUSEL (PUT con Cloudinary)
router.put('/carrusel/:id', verificarSesion, esAdmin, (req, res) => {
    uploadCarrusel.single('imagenArchivo')(req, res, async (errUpload) => {
        if (errUpload) {
            return res.status(400).json({ success: false, message: errUpload.message || 'Error al subir la imagen.' });
        }

        try {
            const { id } = req.params;
            const { titulo, ubicacion, estado } = req.body;

            if (!titulo || !titulo.trim() || !ubicacion || !ubicacion.trim()) {
                return res.status(400).json({ success: false, message: 'El título y la ubicación son obligatorios.' });
            }

            conexion.query(`SELECT imagen, imagen_public_id FROM carrusel WHERE Id = ?`, [id], async (errSelect, rows) => {
                if (errSelect || rows.length === 0) {
                    return res.status(404).json({ success: false, message: 'La foto indicada no existe.' });
                }

                const actual = rows[0];
                let imagenFinal = actual.imagen;
                let publicIdFinal = actual.imagen_public_id;
                let nuevoPublicIdSubido = null;

                if (req.file) {
                    const subida = await subirBufferACloudinary(req.file.buffer, {
                        folder: 'intranet_hidroven/carrusel'
                    });
                    imagenFinal = subida.url;
                    publicIdFinal = subida.publicId;
                    nuevoPublicIdSubido = subida.publicId;
                }

                const estadoValido = estado === 'Inactivo' ? 'Inactivo' : 'Activo';

                const queryUpdate = `UPDATE carrusel SET titulo = ?, ubicacion = ?, imagen = ?, imagen_public_id = ?, estado = ? WHERE Id = ?`;
                conexion.query(queryUpdate, [titulo.trim(), ubicacion.trim(), imagenFinal, publicIdFinal, estadoValido, id], async (errUpdate) => {
                    if (errUpdate) {
                        if (nuevoPublicIdSubido) await eliminarDeCloudinary(nuevoPublicIdSubido);
                        console.error('Error al actualizar foto del carrusel:', errUpdate);
                        return res.status(500).json({ success: false, message: 'Error al actualizar la foto.' });
                    }

                    if (req.file && actual.imagen_public_id && actual.imagen_public_id !== publicIdFinal) {
                        await eliminarDeCloudinary(actual.imagen_public_id);
                    }

                    res.json({ success: true, message: 'Foto actualizada correctamente.' });
                });
            });
        } catch (error) {
            console.error('Error PUT /api/carrusel/:id:', error);
            res.status(500).json({ success: false, message: 'Error al actualizar la foto en Cloudinary.' });
        }
    });
});

// 18. CAMBIAR ESTADO DE FOTO DEL CARRUSEL (PATCH)
router.patch('/carrusel/:id/estado', verificarSesion, esAdmin, (req, res) => {
    const { id } = req.params;
    const estadoValido = req.body.estado === 'Inactivo' ? 'Inactivo' : 'Activo';

    const query = `UPDATE carrusel SET estado = ? WHERE Id = ?`;
    conexion.query(query, [estadoValido, id], (err) => {
        if (err) {
            console.error('Error al cambiar estado de foto:', err);
            return res.status(500).json({ success: false, message: 'Error al cambiar el estado.' });
        }
        res.json({ success: true, message: `Foto marcada como ${estadoValido}.` });
    });
});

// 19. ELIMINAR FOTO DEL CARRUSEL (DELETE con Cloudinary)
router.delete('/carrusel/:id', verificarSesion, esAdmin, (req, res) => {
    const { id } = req.params;

    conexion.query(`SELECT imagen_public_id FROM carrusel WHERE Id = ?`, [id], (errSelect, rows) => {
        if (errSelect || rows.length === 0) {
            return res.status(404).json({ success: false, message: 'La foto no fue encontrada.' });
        }

        const publicIdGuardado = rows[0].imagen_public_id;
        conexion.query(`DELETE FROM carrusel WHERE Id = ?`, [id], async (errDelete) => {
            if (errDelete) {
                console.error('Error al eliminar foto del carrusel:', errDelete);
                return res.status(500).json({ success: false, message: 'Error al eliminar la foto.' });
            }

            if (publicIdGuardado) {
                await eliminarDeCloudinary(publicIdGuardado);
            }

            res.json({ success: true, message: 'Foto eliminada del carrusel.' });
        });
    });
});

module.exports = router;
