
const CLAVE_POR_DEFECTO = '%hidrolara123%';

// Limpia cualquier caracter que no sea dígito (0-9)
const limpiarDigitos = (valor = '') => String(valor).replace(/\D/g, '');

/**
 * Valida cédula venezolana numérica (ej. "12345678").
 * Acepta entre 6 y 9 dígitos numéricos limpios.
 */
function validarCedulaVE(valor) {
    const cedulaLimpia = limpiarDigitos(valor);

    if (!cedulaLimpia) {
        return { ok: false, message: 'La cédula es obligatoria.' };
    }

    if (!/^\d{6,9}$/.test(cedulaLimpia)) {
        return {
            ok: false,
            message: 'La cédula venezolana debe contener entre 6 y 9 dígitos numéricos.'
        };
    }

    return { ok: true, value: cedulaLimpia };
}

/**
 * Valida teléfono venezolano (ej. "04245387076").
 * Acepta 11 dígitos iniciando con códigos de área/operadora válidos de Venezuela:
 * - Móviles: 0412, 0414, 0416, 0422, 0424, 0426
 * - Fijos: 02xx (del 0212 al 0295)
 */
function validarTelefonoVE(valor) {
    const telefonoLimpio = limpiarDigitos(valor);

    if (!telefonoLimpio) {
        return { ok: false, message: 'El teléfono es obligatorio.' };
    }

    if (!/^(0412|0414|0416|0422|0424|0426|02\d{2})\d{7}$/.test(telefonoLimpio)) {
        return {
            ok: false,
            message: 'Ingrese un número de teléfono venezolano válido de 11 dígitos (ej. 04245387076).'
        };
    }

    return { ok: true, value: telefonoLimpio };
}

/**
 * Valida contraseña para cambios/recuperación:
 * - Mínimo 8 caracteres en total.
 * - Al menos 1 carácter especial (sin límite máximo restrictivo de especiales).
 * - No permite reutilizar la clave por defecto en cambios/recuperación.
 */
function validarPasswordSegura(password, opciones = {}) {
    const { permitirPorDefecto = false } = opciones;
    const clave = typeof password === 'string' ? password : '';

    if (!clave) {
        return { ok: false, message: 'La contraseña es obligatoria.' };
    }

    if (!permitirPorDefecto && clave === CLAVE_POR_DEFECTO) {
        return {
            ok: false,
            message: 'No puedes usar la contraseña por defecto. Elige una contraseña personal.'
        };
    }

    if (clave.length < 8) {
        return {
            ok: false,
            message: 'La contraseña debe tener al menos 8 caracteres.'
        };
    }

    // Al menos un carácter especial (cualquier caracter que no sea letra ni número)
    if (!/[^A-Za-z0-9]/.test(clave)) {
        return {
            ok: false,
            message: 'La contraseña debe incluir al menos un carácter especial (ej. *, /, -, +, $, @).'
        };
    }

    return { ok: true, value: clave };
}

/**
 * Valida correo electrónico opcional:
 * - Si viene vacío o null/undefined, devuelve value: null (campo libre).
 * - Si viene con texto, valida formato de correo y lo normaliza en minúsculas.
 */
function validarCorreoOpcional(valor) {
    if (valor === undefined || valor === null) {
        return { ok: true, value: null };
    }

    const correoLimpio = String(valor).trim().toLowerCase();

    if (correoLimpio === '') {
        return { ok: true, value: null };
    }

    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!regexCorreo.test(correoLimpio)) {
        return {
            ok: false,
            message: 'Ingrese un correo electrónico válido o déjelo vacío.'
        };
    }

    return { ok: true, value: correoLimpio };
}

module.exports = {
    CLAVE_POR_DEFECTO,
    limpiarDigitos,
    validarCedulaVE,
    validarTelefonoVE,
    validarPasswordSegura,
    validarCorreoOpcional
};