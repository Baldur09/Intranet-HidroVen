const URL_DOLAR_OFICIAL = 'https://ve.dolarapi.com/v1/dolares/oficial';
const TIEMPO_CACHE_MS = 2 * 60 * 60 * 1000; // 2 horas

let cacheTasa = {
    disponible: false,
    valor: null,
    valorFormateado: 'No disponible',
    fechaActualizacion: null,
    ultimaConsulta: 0
};

function formatearFechaVE(isoString) {
    if (!isoString) return 'Sin fecha registrada';
    try {
        const fecha = new Date(isoString);
        return fecha.toLocaleString('es-VE', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    } catch (e) {
        return isoString;
    }
}

async function obtenerTasaBCV() {
    const ahora = Date.now();

    if (cacheTasa.disponible && (ahora - cacheTasa.ultimaConsulta) < TIEMPO_CACHE_MS) {
        return cacheTasa;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    try {
        const response = await fetch(URL_DOLAR_OFICIAL, {
            signal: controller.signal,
            headers: { 'Accept': 'application/json' }
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const promedio = Number(data?.promedio);

        if (!Number.isFinite(promedio) || promedio <= 0) {
            throw new Error('Valor promedio inválido en respuesta de API');
        }

        cacheTasa = {
            disponible: true,
            valor: promedio,
            valorFormateado: promedio.toLocaleString('es-VE', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }),
            fechaActualizacion: formatearFechaVE(data.fechaActualizacion),
            ultimaConsulta: ahora
        };

        return cacheTasa;
    } catch (error) {
        clearTimeout(timeoutId);
        console.error('Error al consultar API Dólar BCV:', error.message);

        cacheTasa = {
            disponible: false,
            valor: null,
            valorFormateado: 'No disponible',
            fechaActualizacion: null,
            ultimaConsulta: ahora
        };

        return cacheTasa;
    }
}

module.exports = {
    obtenerTasaBCV
};