// ════════════════════════════════════════════════════════════════
// Helper: limpiar y convertir número
// ════════════════════════════════════════════════════════════════
function limpiarNumero(valor) {
  if (valor === null || valor === undefined) return null;
  const limpio = String(valor).replace(/[.\-\s]/g, '').trim();
  if (limpio === '') return null;
  const n = Number(limpio);
  return isNaN(n) ? null : n;
}

// ════════════════════════════════════════════════════════════════
// Tabla de alumnos (solo si existe en la vista)
// ════════════════════════════════════════════════════════════════
function cargarAlumnos() {
  const tbody      = document.querySelector("#alumnosTable tbody");
  const selectAnio = document.getElementById("selectCursoAnio");
  const selectDiv  = document.getElementById("selectCursoDivision");

  if (!tbody) return; // no hay tabla en esta vista, salir silenciosamente

  const anio     = selectAnio?.value || '';
  const division = selectDiv?.value  || '';

  let url = "/alumnos";
  const params = [];
  if (anio)     params.push(`anio=${anio}`);
  if (division) params.push(`division=${division}`);
  if (params.length) url += '?' + params.join('&');

  fetchWithAuth(url, { method: "GET" })
    .then(res => res.json())
    .then(data => {
      tbody.innerHTML = '';
      if (!data.length) {
        tbody.innerHTML = `
          <tr>
            <td colspan="5" class="px-4 py-8 text-center text-sm text-gray-400">
              No se encontraron alumnos para los filtros seleccionados.
            </td>
          </tr>`;
        return;
      }
      data.forEach(alumno => {
        const fila = document.createElement("tr");
        fila.className = "hover:bg-gray-50 transition-colors";
        fila.innerHTML = `
          <td class="px-4 py-3 text-sm text-gray-600">${alumno.id_alumno}</td>
          <td class="px-4 py-3 text-sm text-gray-700 font-medium">${alumno.legajo}</td>
          <td class="px-4 py-3 text-sm text-gray-900 font-medium">
            ${alumno.nombre} <span class="font-bold">${alumno.apellido.toUpperCase()}</span>
          </td>
          <td class="px-4 py-3 text-sm text-gray-700">${alumno.dni}</td>
          <td class="px-4 py-3">
            <div class="flex gap-2 justify-center">
              <button
                class="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                onclick='verMasDesdeTabla(${JSON.stringify(alumno)})'>Ver más</button>
              <button
                class="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition"
                onclick='editarDesdeTabla(${JSON.stringify(alumno)})'>Editar</button>
            </div>
          </td>
        `;
        tbody.appendChild(fila);
      });
    })
    .catch(error => console.error("Error al cargar los alumnos:", error));
}

// ════════════════════════════════════════════════════════════════
// Inicialización de tabla y filtros (solo si existen)
// ════════════════════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  const selectAnio = document.getElementById("selectCursoAnio");
  const selectDiv  = document.getElementById("selectCursoDivision");

  if (selectAnio) selectAnio.addEventListener("change", cargarAlumnos);
  if (selectDiv)  selectDiv.addEventListener("change",  cargarAlumnos);

  // Solo cargar tabla si existe
  if (document.querySelector("#alumnosTable tbody")) {
    cargarAlumnos();
  }
});

// ════════════════════════════════════════════════════════════════
// Ver más desde tabla
// ════════════════════════════════════════════════════════════════
function verMasDesdeTabla(alumno) {
  registrarLog(
    LOG_OP.VER_DETALLE_ALUMNO,
    `Ver detalle del alumno: ${alumno.nombre} ${alumno.apellido} (DNI: ${alumno.dni})`,
    `${alumno.nombre} ${alumno.apellido}`
  );
  if (typeof abrirDetalleDirecto === 'function') {
    abrirDetalleDirecto(alumno, false);
  }
}

// ════════════════════════════════════════════════════════════════
// Editar desde tabla
// ════════════════════════════════════════════════════════════════
function editarDesdeTabla(alumno) {
  registrarLog(
    LOG_OP.EDITAR_ALUMNO,
    `Apertura de edición del alumno: ${alumno.nombre} ${alumno.apellido} (DNI: ${alumno.dni})`,
    `${alumno.nombre} ${alumno.apellido}`
  );
  if (typeof abrirDetalleDirecto === 'function') {
    abrirDetalleDirecto(alumno, true);
  }
}

// ════════════════════════════════════════════════════════════════
// Nueva Inscripción — submit
// ════════════════════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  const formAlumno = document.getElementById("formAlumno");
  if (!formAlumno) return;

  formAlumno.addEventListener("submit", async function (e) {
    e.preventDefault();
    const btnSubmit  = document.getElementById('btnSubmitInscripcion');
    const feedbackEl = document.getElementById('feedbackInscripcion');
    if (btnSubmit) { btnSubmit.disabled = true; btnSubmit.textContent = 'Guardando...'; }

    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());

    // Conversiones seguras
    data.hermanos   = data.hermanos === "true";
    data.legajo     = limpiarNumero(data.legajo);
    data.dni        = limpiarNumero(data.dni);
    data.cuil       = limpiarNumero(data.cuil);
    data.tutor_dni  = limpiarNumero(data.tutor_dni);
    data.tutor_cuil = limpiarNumero(data.tutor_cuil);

    console.log("📤 Enviando alta alumno:", data);

    try {
      const response = await fetchWithAuth("/alumnos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || resData.mensaje || "Error al insertar alumno");
      }

      registrarLog(
        LOG_OP.ALTA_ALUMNO,
        `Alta de alumno: ${data.nombre} ${data.apellido} (DNI: ${data.dni}, Legajo: ${data.legajo})`,
        `${data.nombre} ${data.apellido}`
      );

      if (feedbackEl) {
        feedbackEl.textContent = '✓ Alumno inscripto correctamente.';
        feedbackEl.className = 'rounded-xl px-4 py-3 text-sm border mt-4 bg-green-50 border-green-200 text-green-700';
        feedbackEl.classList.remove('hidden');
      }

      setTimeout(() => {
        const modal = document.getElementById('modalFormAlumno');
        if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
        this.reset();
        // Actualizar estadísticas si la función existe
        if (typeof cargarEstadisticas === 'function') cargarEstadisticas();
        // Recargar tabla si existe
        cargarAlumnos();
      }, 1200);

    } catch (error) {
      console.error("❌ Error alta alumno:", error);
      if (feedbackEl) {
        feedbackEl.textContent = 'Error: ' + error.message;
        feedbackEl.className = 'rounded-xl px-4 py-3 text-sm border mt-4 bg-red-50 border-red-200 text-red-700';
        feedbackEl.classList.remove('hidden');
      }
    } finally {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
          </svg>
          Agregar Alumno`;
      }
    }
  });
});

// ════════════════════════════════════════════════════════════════
// Formulario editar legacy
// ════════════════════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  const formEditar = document.getElementById("formAlumnoEditar");
  if (!formEditar) return;

  formEditar.addEventListener("submit", async function (e) {
    e.preventDefault();
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());
    data.legajo     = limpiarNumero(data.legajo);
    data.dni        = limpiarNumero(data.dni);
    data.cuil       = limpiarNumero(data.cuil);
    data.tutor_dni  = limpiarNumero(data.tutor_dni);
    data.tutor_cuil = limpiarNumero(data.tutor_cuil);
    data.hermanos   = data.hermanos === "true";

    try {
      const response = await fetchWithAuth(`/alumnos/${data.id_alumno}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Error al actualizar alumno");

      registrarLog(
        LOG_OP.EDITAR_ALUMNO,
        `Edición de alumno (ID: ${data.id_alumno}, DNI: ${data.dni})`,
        `${data.nombre} ${data.apellido}`
      );

      alert("Alumno actualizado correctamente");
      location.reload();
    } catch (error) {
      alert("Error al actualizar");
      console.error(error);
    }
  });
});