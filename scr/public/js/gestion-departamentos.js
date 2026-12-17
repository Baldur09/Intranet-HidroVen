(function() {
  let departamentosDB = [];
  let paginaActual = 1;
  let registrosPorPagina = 10;

  const modalDepto = document.getElementById('modal-departamento');
  const formDepto = document.getElementById('form-departamento');
  const inputId = document.getElementById('depto-id');
  const inputNombre = document.getElementById('input-depto-nombre');
  const inputExtension = document.getElementById('input-depto-extension');
  const selectEstadoModal = document.getElementById('select-depto-estado');

  const btnAbrirModal = document.getElementById('btn-abrir-modal-depto');
  const btnCerrarModal = document.getElementById('btn-cerrar-modal-depto');
  const btnCerrarModalX = document.getElementById('btn-cerrar-modal-depto-x');

  const errorBox = document.getElementById('error-modal-depto');
  const errorTexto = document.getElementById('texto-error-modal-depto');

  const filtroBusqueda = document.getElementById('filtro-busqueda-depto');
  const filtroEstado = document.getElementById('filtro-estado-depto');
  const selectLimitePag = document.getElementById('select-limite-pag-depto');

  const toast = document.getElementById('toast-depto');
  const toastMensaje = document.getElementById('toast-depto-mensaje');
  const toastIcono = document.getElementById('toast-depto-icono');

  function mostrarToast(texto, tipo = 'success') {
    if (!toast || !toastMensaje) return;
    toastMensaje.textContent = texto;
    if (toastIcono) {
      if (tipo === 'error') {
        toastIcono.textContent = 'error';
        toastIcono.className = 'material-symbols-outlined text-red-400 text-[22px]';
      } else {
        toastIcono.textContent = 'check_circle';
        toastIcono.className = 'material-symbols-outlined text-secondary-container text-[22px]';
      }
    }
    toast.classList.remove('hidden');
    toast.classList.add('flex');
    setTimeout(() => {
      toast.classList.add('hidden');
      toast.classList.remove('flex');
    }, 3500);
  }

  function mostrarError(mensaje) {
    if (errorBox && errorTexto) {
      errorTexto.textContent = mensaje;
      errorBox.classList.remove('hidden');
      errorBox.classList.add('flex');
    }
  }

  function ocultarError() {
    if (errorBox && errorTexto) {
      errorTexto.textContent = '';
      errorBox.classList.add('hidden');
      errorBox.classList.remove('flex');
    }
  }

  function escapeHtml(texto) {
    return String(texto || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function abrirModalCrear() {
    ocultarError();
    if (formDepto) formDepto.reset();
    if (inputId) inputId.value = '';
    if (selectEstadoModal) selectEstadoModal.value = 'Activo';

    const titulo = document.getElementById('titulo-modal-depto');
    const subtitulo = document.getElementById('subtitulo-modal-depto');
    const icono = document.getElementById('icono-modal-depto');
    const btnTexto = document.getElementById('texto-btn-guardar-depto');

    if (titulo) titulo.textContent = 'Nuevo Departamento';
    if (subtitulo) subtitulo.textContent = 'Registra un departamento para usuarios y directorio.';
    if (icono) icono.textContent = 'add_business';
    if (btnTexto) btnTexto.textContent = 'Guardar Departamento';

    if (modalDepto) {
      modalDepto.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      if (inputNombre) inputNombre.focus();
    }
  }

  function abrirModalEditar(depto) {
    if (!depto) return;
    ocultarError();
    if (inputId) inputId.value = depto.Id;
    if (inputNombre) inputNombre.value = depto.nombre || '';
    if (inputExtension) inputExtension.value = depto.extension || '';
    if (selectEstadoModal) selectEstadoModal.value = depto.estado === 'Inactivo' ? 'Inactivo' : 'Activo';

    const titulo = document.getElementById('titulo-modal-depto');
    const subtitulo = document.getElementById('subtitulo-modal-depto');
    const icono = document.getElementById('icono-modal-depto');
    const btnTexto = document.getElementById('texto-btn-guardar-depto');

    if (titulo) titulo.textContent = 'Editar Departamento';
    if (subtitulo) subtitulo.textContent = 'Modifica el nombre, extensión o estado del departamento.';
    if (icono) icono.textContent = 'edit_square';
    if (btnTexto) btnTexto.textContent = 'Guardar Cambios';

    if (modalDepto) {
      modalDepto.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      if (inputNombre) inputNombre.focus();
    }
  }

  function cerrarModal() {
    ocultarError();
    if (modalDepto) {
      modalDepto.classList.add('hidden');
      document.body.style.overflow = '';
    }
    if (formDepto) formDepto.reset();
    if (inputId) inputId.value = '';
  }

  if (btnAbrirModal) btnAbrirModal.addEventListener('click', abrirModalCrear);
  if (btnCerrarModal) btnCerrarModal.addEventListener('click', cerrarModal);
  if (btnCerrarModalX) btnCerrarModalX.addEventListener('click', cerrarModal);
  if (modalDepto) {
    modalDepto.addEventListener('click', (e) => {
      if (e.target === modalDepto) cerrarModal();
    });
  }

  async function cargarDepartamentos() {
    try {
      const resp = await fetch('/api/departamentos?todos=1');
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.message || 'No se pudieron cargar los departamentos.');
      }
      departamentosDB = Array.isArray(data.departamentos) ? data.departamentos : [];
      actualizarKPIs();
      aplicarFiltros();
    } catch (error) {
      console.error('Error al cargar departamentos:', error);
      mostrarToast(error.message || 'Error al cargar departamentos.', 'error');
    }
  }

  function actualizarKPIs() {
    const totalEl = document.getElementById('kpi-total-deptos');
    const activosEl = document.getElementById('kpi-activos-deptos');
    const inactivosEl = document.getElementById('kpi-inactivos-deptos');

    const total = departamentosDB.length;
    const activos = departamentosDB.filter(d => d.estado === 'Activo').length;
    const inactivos = departamentosDB.filter(d => d.estado !== 'Activo').length;

    if (totalEl) totalEl.textContent = total;
    if (activosEl) activosEl.textContent = activos;
    if (inactivosEl) inactivosEl.textContent = inactivos;
  }

  function obtenerFiltrados() {
    const q = (filtroBusqueda ? filtroBusqueda.value : '').trim().toLowerCase();
    const estadoFiltro = filtroEstado ? filtroEstado.value : 'todos';

    return departamentosDB.filter(d => {
      const nombre = String(d.nombre || '').toLowerCase();
      const ext = String(d.extension || '').toLowerCase();
      const estado = d.estado === 'Inactivo' ? 'Inactivo' : 'Activo';

      const coincideBusqueda = !q || nombre.includes(q) || ext.includes(q);
      const coincideEstado = estadoFiltro === 'todos' || estado === estadoFiltro;
      return coincideBusqueda && coincideEstado;
    });
  }

  function aplicarFiltros() {
    const lista = obtenerFiltrados();
    renderizarTabla(lista);
  }

  function renderizarTabla(listaFiltrada) {
    const tbody = document.getElementById('tabla-departamentos-cuerpo');
    const spanInicio = document.getElementById('pag-depto-inicio');
    const spanFin = document.getElementById('pag-depto-fin');
    const spanTotal = document.getElementById('pag-depto-total');
    const contenedorPag = document.getElementById('contenedor-paginacion-depto');

    if (!tbody) return;

    const total = listaFiltrada.length;
    if (spanTotal) spanTotal.textContent = total;

    if (total === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="py-8 px-4 text-center text-outline">No hay departamentos que coincidan con el filtro.</td></tr>`;
      if (spanInicio) spanInicio.textContent = 0;
      if (spanFin) spanFin.textContent = 0;
      if (contenedorPag) contenedorPag.innerHTML = '';
      return;
    }

    const totalPaginas = Math.ceil(total / registrosPorPagina);
    if (paginaActual > totalPaginas) paginaActual = totalPaginas;
    if (paginaActual < 1) paginaActual = 1;

    const inicio = (paginaActual - 1) * registrosPorPagina;
    const fin = Math.min(inicio + registrosPorPagina, total);
    const paginaItems = listaFiltrada.slice(inicio, fin);

    if (spanInicio) spanInicio.textContent = inicio + 1;
    if (spanFin) spanFin.textContent = fin;

    tbody.innerHTML = paginaItems.map(d => {
      const extLimpia = d.extension ? String(d.extension).trim() : '';
      const esActivo = d.estado !== 'Inactivo';
      const badgeExt = extLimpia
        ? `<span class="inline-flex items-center justify-center px-3 py-1 rounded-md bg-primary-fixed/50 text-primary font-mono font-bold text-xs">${escapeHtml(extLimpia)}</span>`
        : `<span class="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-surface-container text-outline font-medium text-xs">S/E</span>`;

      const badgeEstado = esActivo
        ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-caps font-label-caps bg-secondary-fixed/50 text-on-secondary-fixed-variant">
             <span class="w-1.5 h-1.5 rounded-full bg-secondary"></span>Activo
           </span>`
        : `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-caps font-label-caps bg-error-container text-on-error-container">
             <span class="w-1.5 h-1.5 rounded-full bg-error"></span>Inactivo
           </span>`;

      const nuevoEstado = esActivo ? 'Inactivo' : 'Activo';
      const tituloToggle = esActivo ? 'Desactivar departamento' : 'Activar departamento';
      const iconoToggle = esActivo ? 'block' : 'check_circle';

      return `
        <tr class="hover:bg-surface-container-low/60 transition-colors ${!esActivo ? 'opacity-80' : ''}" data-id="${d.Id}">
          <td class="py-3.5 px-4 font-medium text-on-surface">${escapeHtml(d.nombre)}</td>
          <td class="py-3.5 px-4 text-center">${badgeExt}</td>
          <td class="py-3.5 px-4">${badgeEstado}</td>
          <td class="py-3.5 px-4">
            <div class="flex items-center justify-center gap-1.5">
              <button type="button" class="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-surface-container text-on-surface-variant hover:text-primary transition-all cursor-pointer btn-editar-depto" title="Editar departamento">
                <span class="material-symbols-outlined text-[20px]">edit</span>
              </button>
              <button type="button" data-next-estado="${nuevoEstado}" class="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-surface-container text-on-surface-variant hover:text-primary transition-all cursor-pointer btn-toggle-depto" title="${tituloToggle}">
                <span class="material-symbols-outlined text-[20px]">${iconoToggle}</span>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    if (contenedorPag) {
      let htmlPag = `
        <button type="button" class="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-surface-container-high text-on-surface text-xs font-medium hover:bg-surface-container transition-all ${paginaActual === 1 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}" ${paginaActual === 1 ? 'disabled' : ''} onclick="cambiarPaginaDepto(${paginaActual - 1})">Anterior</button>
      `;
      for (let i = 1; i <= totalPaginas; i++) {
        htmlPag += `
          <button type="button" class="w-8 h-8 rounded-lg text-xs font-semibold transition-all ${i === paginaActual ? 'bg-primary text-on-primary shadow-sm' : 'bg-surface-container-lowest border border-surface-container-high text-on-surface hover:bg-surface-container'} cursor-pointer" onclick="cambiarPaginaDepto(${i})">${i}</button>
        `;
      }
      htmlPag += `
        <button type="button" class="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-surface-container-high text-on-surface text-xs font-medium hover:bg-surface-container transition-all ${paginaActual === totalPaginas ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}" ${paginaActual === totalPaginas ? 'disabled' : ''} onclick="cambiarPaginaDepto(${paginaActual + 1})">Siguiente</button>
      `;
      contenedorPag.innerHTML = htmlPag;
    }
  }

  window.cambiarPaginaDepto = function(nuevaPag) {
    paginaActual = nuevaPag;
    aplicarFiltros();
  };

  const tbodyDepto = document.getElementById('tabla-departamentos-cuerpo');
  if (tbodyDepto) {
    tbodyDepto.addEventListener('click', async (e) => {
      const fila = e.target.closest('tr[data-id]');
      if (!fila) return;
      const id = Number(fila.dataset.id);
      const depto = departamentosDB.find(item => Number(item.Id) === id);
      if (!depto) return;

      if (e.target.closest('.btn-editar-depto')) {
        abrirModalEditar(depto);
        return;
      }

      const btnToggle = e.target.closest('.btn-toggle-depto');
      if (btnToggle) {
        const estadoDestino = btnToggle.dataset.nextEstado || 'Inactivo';
        try {
          const resp = await fetch(`/api/departamentos/${id}/baja`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: estadoDestino })
          });
          const data = await resp.json();
          if (!resp.ok || !data.success) {
            throw new Error(data.message || 'No se pudo cambiar el estado.');
          }
          mostrarToast(data.message || 'Estado actualizado.');
          cargarDepartamentos();
        } catch (error) {
          console.error('Error al cambiar estado:', error);
          mostrarToast(error.message || 'Error al cambiar estado.', 'error');
        }
      }
    });
  }

  if (formDepto) {
    formDepto.addEventListener('submit', async (e) => {
      e.preventDefault();
      ocultarError();

      const nombre = (inputNombre ? inputNombre.value : '').trim();
      const extension = (inputExtension ? inputExtension.value : '').trim();
      const estado = selectEstadoModal ? selectEstadoModal.value : 'Activo';
      const idEditar = (inputId ? inputId.value : '').trim();

      if (!nombre) {
        mostrarError('El nombre del departamento es obligatorio.');
        if (inputNombre) inputNombre.focus();
        return;
      }

      const payload = { nombre, extension, estado };
      const esEdicion = idEditar !== '';
      const url = esEdicion ? `/api/departamentos/${idEditar}` : '/api/departamentos';
      const method = esEdicion ? 'PUT' : 'POST';

      try {
        const resp = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await resp.json();

        if (!resp.ok || !data.success) {
          mostrarError(data.message || 'No se pudo guardar el departamento.');
          return;
        }

        cerrarModal();
        mostrarToast(data.message || (esEdicion ? 'Departamento actualizado.' : 'Departamento creado.'));
        cargarDepartamentos();
      } catch (error) {
        console.error('Error al guardar departamento:', error);
        mostrarError('No se pudo conectar con el servidor.');
      }
    });
  }

  if (filtroBusqueda) {
    filtroBusqueda.addEventListener('input', () => {
      paginaActual = 1;
      aplicarFiltros();
    });
  }

  if (filtroEstado) {
    filtroEstado.addEventListener('change', () => {
      paginaActual = 1;
      aplicarFiltros();
    });
  }

  if (selectLimitePag) {
    selectLimitePag.addEventListener('change', (e) => {
      registrosPorPagina = Number(e.target.value) || 10;
      paginaActual = 1;
      aplicarFiltros();
    });
  }

  cargarDepartamentos();
})();