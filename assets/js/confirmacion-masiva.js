// ════════════════════════════════════════════════════════════════
// CONFIRMACIÓN MASIVA — Módulo global reutilizable
// ════════════════════════════════════════════════════════════════
// Uso desde cualquier vista:
//
//   abrirConfirmacionMasiva({
//     alumnos:    [ { nombre, apellido, dni, legajo }, ... ],
//     curso:      { anio, division, anio_lectivo },
//     onConfirmar: async () => { /* tu POST aquí */ }
//                  // debe lanzar error si falla,
//                  // o devolver { ok: false, mensaje } para mostrar error
//   });
// ════════════════════════════════════════════════════════════════

(function () {

    const MODAL_ID = 'modalConfirmacionMasivaShared';

    // ── Inyectar el modal en el DOM si no existe ─────────────────
    function _inyectar() {
        if (document.getElementById(MODAL_ID)) return;
        const div = document.createElement('div');
        div.innerHTML = `
        <div id="${MODAL_ID}" class="fixed inset-0 hidden items-center justify-center bg-black bg-opacity-60 p-4" style="z-index:9999;">
            <div class="w-full max-w-md rounded-2xl bg-white shadow-xl flex flex-col" style="max-height:85vh;">

                <!-- Header -->
                <div class="p-6 border-b flex-shrink-0">
                    <div class="flex items-center gap-3 mb-1">
                        <div class="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-amber-600" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
                            </svg>
                        </div>
                        <div>
                            <h3 class="text-lg font-bold text-gray-900">Confirmar asignación</h3>
                            <p class="text-sm text-gray-500">¿Estás seguro de que querés realizar esta acción?</p>
                        </div>
                    </div>
                    <div class="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
                        <p class="text-xs font-semibold text-blue-500 uppercase tracking-wide mb-0.5">Curso destino</p>
                        <p id="_cmCurso" class="text-sm font-bold text-blue-800"></p>
                    </div>
                </div>

                <!-- Lista alumnos -->
                <div class="flex flex-col flex-1 overflow-hidden">
                    <div class="px-6 pt-4 pb-2 flex-shrink-0 flex items-center justify-between">
                        <p class="text-sm font-semibold text-gray-700">Alumnos a asignar</p>
                        <span id="_cmCantidad" class="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full"></span>
                    </div>
                    <div id="_cmLista" class="overflow-y-auto flex-1 border-y divide-y" style="max-height:280px;"></div>
                </div>

                <!-- Footer -->
                <div class="p-6 flex flex-col gap-3 flex-shrink-0">
                    <div id="_cmFeedback" class="hidden rounded-lg px-4 py-3 text-sm border"></div>
                    <div class="flex items-center gap-3">
                        <button id="_cmBtnCancelar"
                            class="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition">
                            Cancelar
                        </button>
                        <button id="_cmBtnConfirmar"
                            class="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                            </svg>
                            Sí, asignar
                        </button>
                    </div>
                </div>

            </div>
        </div>`;
        document.body.appendChild(div.firstElementChild);

        // Listeners fijos (solo se registran una vez)
        document.getElementById('_cmBtnCancelar').addEventListener('click', _cerrar);
    }

    // ── Helpers internos ─────────────────────────────────────────
    function _escapar(v) {
        return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
    }

    function _cerrar() {
        const m = document.getElementById(MODAL_ID);
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
    }

    function _abrir() {
        const m = document.getElementById(MODAL_ID);
        if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
    }

    function _feedback(msg, tipo) {
        const el = document.getElementById('_cmFeedback');
        if (!el) return;
        el.textContent = msg;
        el.className = 'rounded-lg px-4 py-3 text-sm border';
        if (tipo === 'success') el.classList.add('bg-green-50', 'border-green-200', 'text-green-700');
        else if (tipo === 'error') el.classList.add('bg-red-50', 'border-red-200', 'text-red-700');
        else el.classList.add('bg-slate-50', 'border-slate-200', 'text-slate-600');
        el.classList.remove('hidden');
    }

    function _resetBtn() {
        const btn = document.getElementById('_cmBtnConfirmar');
        if (!btn) return;
        btn.disabled = false;
        btn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
            </svg>
            Sí, asignar`;
    }

    // ── API pública ───────────────────────────────────────────────
    /**
     * @param {Object} opciones
     * @param {Array}    opciones.alumnos     - Array de { nombre, apellido, dni, legajo }
     * @param {Object}   opciones.curso       - { anio, division, anio_lectivo }
     * @param {Function} opciones.onConfirmar - async function(); lanza Error si falla
     * @param {Function} [opciones.onExito]   - callback opcional tras éxito (antes de cerrar)
     */
    window.abrirConfirmacionMasiva = function ({ alumnos = [], curso = {}, onConfirmar, onExito } = {}) {
        _inyectar();

        // Curso destino
        const cursoEl = document.getElementById('_cmCurso');
        if (cursoEl) cursoEl.textContent = `${curso.anio} año — División ${curso.division} (${curso.anio_lectivo})`;

        // Contador
        const cantEl = document.getElementById('_cmCantidad');
        if (cantEl) cantEl.textContent = `${alumnos.length} alumno${alumnos.length === 1 ? '' : 's'} seleccionado${alumnos.length === 1 ? '' : 's'}`;

        // Lista
        const listaEl = document.getElementById('_cmLista');
        if (listaEl) {
            listaEl.innerHTML = '';
            alumnos.forEach((alumno, index) => {
                const item = document.createElement('div');
                item.className = 'flex items-center gap-3 px-4 py-2.5 ' + (index % 2 === 0 ? 'bg-white' : 'bg-gray-50');
                item.innerHTML = `
                    <div class="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
                        </svg>
                    </div>
                    <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-gray-800">${_escapar(alumno.apellido)}, ${_escapar(alumno.nombre)}</p>
                        <p class="text-xs text-gray-500">DNI: ${_escapar(alumno.dni || '-')} · Legajo: ${_escapar(alumno.legajo || '-')}</p>
                    </div>`;
                listaEl.appendChild(item);
            });
        }

        // Reset feedback y botón
        const fbEl = document.getElementById('_cmFeedback');
        if (fbEl) { fbEl.textContent = ''; fbEl.classList.add('hidden'); }
        _resetBtn();

        // Registrar handler del botón confirmar (reemplazar el anterior)
        const btnConfirmar = document.getElementById('_cmBtnConfirmar');
        const nuevoBtn = btnConfirmar.cloneNode(true); // quita listeners previos
        btnConfirmar.parentNode.replaceChild(nuevoBtn, btnConfirmar);

        nuevoBtn.addEventListener('click', async () => {
            nuevoBtn.disabled = true;
            nuevoBtn.textContent = 'Asignando...';
            const fbEl = document.getElementById('_cmFeedback');
            if (fbEl) { fbEl.textContent = ''; fbEl.classList.add('hidden'); }

            try {
                const resultado = await onConfirmar();
                const mensaje = resultado?.mensaje || `${alumnos.length} alumno(s) asignados correctamente.`;
                _feedback(mensaje, 'success');
                if (onExito) onExito();
                setTimeout(_cerrar, 1500);
            } catch (err) {
                _feedback(err?.message || 'No se pudo realizar la asignación.', 'error');
                _resetBtn();
            }
        });

        _abrir();
    };

})();