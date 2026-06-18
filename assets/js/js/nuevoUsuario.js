// ========== MODULO DE CREAR USUARIO ==========

document.getElementById('formAgregarUsuario').addEventListener('submit', async function(event) {
    event.preventDefault();
    const btn = document.getElementById('btnAgregarUsuario');
    btn.disabled = true;
    btn.textContent = "Guardando...";

    const nombre   = document.getElementById('nombre').value;
    const password = document.getElementById('password').value;
    const password2 = document.getElementById('password2').value;
    const dni      = document.getElementById('dni').value;
    const dni2     = document.getElementById('dni2').value;
    const id_rol   = document.getElementById('rol').value;
    const id_grupo = document.getElementById('grupo').value;

    // Validaciones frontend
    if (password !== password2) {
        alert('Las contraseñas no coinciden. Verifique ambas contraseñas.');
        btn.disabled = false;
        btn.textContent = "Agregar Usuario";
        return;
    }
    if (dni !== dni2) {
        alert('Los DNI no coinciden. Verifique ambos DNI.');
        btn.disabled = false;
        btn.textContent = "Agregar Usuario";
        return;
    }
    if (!validarPassword(password)) {
        alert('La contraseña debe tener entre 8 y 16 caracteres, incluir mayúsculas, minúsculas, números y caracteres especiales.');
        btn.disabled = false;
        btn.textContent = "Agregar Usuario";
        return;
    }

    const data = { nombre, password, dni, id_rol, id_grupo };

    try {
        const res = await fetchWithAuth('/usuarios', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const respuesta = await res.json();

        if (res.ok) {
            alert('Usuario agregado correctamente: ' + respuesta);
            cerrarModalAgregarUsuario();
            if (typeof cargarUsuarios === "function") cargarUsuarios();
            if (typeof cargarUsuariosPorRol === "function") cargarUsuariosPorRol();
        } else {
            alert('Error: ' + (respuesta.error || respuesta.errors || respuesta));
        }
    } catch (err) {
        console.error(err);
        alert('Error de red o servidor. Intente nuevamente.');
    }

    btn.disabled = false;
    btn.textContent = "Agregar Usuario";
});

// ========== ABRIR / CERRAR MODAL ==========

function abrirModalAgregarUsuario() {
    document.getElementById('modalAgregarUsuario').style.display = 'flex';
    cargarRolesYGrupos();
    const btn = document.getElementById('btnAgregarUsuario');
    btn.disabled = false;
    btn.textContent = "Agregar Usuario";
}

function cerrarModalAgregarUsuario() {
    document.getElementById('modalAgregarUsuario').style.display = 'none';
    document.getElementById('formAgregarUsuario').reset();
    const btn = document.getElementById('btnAgregarUsuario');
    btn.disabled = false;
    btn.textContent = "Agregar Usuario";
}

// ========== CARGAR ROLES Y GRUPOS ==========

function cargarRolesYGrupos() {
    const selectRol   = document.getElementById('rol');
    const selectGrupo = document.getElementById('grupo');
    selectRol.innerHTML   = "<option disabled selected>Cargando...</option>";
    selectGrupo.innerHTML = "<option disabled selected>Cargando...</option>";

    fetchWithAuth('/usuarios/roles')
        .then(res => res.json())
        .then(roles => {
            selectRol.innerHTML = "";
            roles.forEach(r => {
                selectRol.innerHTML += `<option value="${r.id_rol}">${r.nombre}</option>`;
            });
        })
        .catch(() => {
            selectRol.innerHTML = "<option disabled>Error al cargar roles</option>";
        });

    fetchWithAuth('/usuarios/grupos')
        .then(res => res.json())
        .then(grupos => {
            selectGrupo.innerHTML = "";
            grupos.forEach(g => {
                selectGrupo.innerHTML += `<option value="${g.id_grupo}">${g.nombre}</option>`;
            });
        })
        .catch(() => {
            selectGrupo.innerHTML = "<option disabled>Error al cargar grupos</option>";
        });
}

// ========== VALIDACIÓN DE CONTRASEÑA ==========

function validarPassword(password) {
    if (typeof password !== 'string') return false;
    if (password.length < 8 || password.length > 16) return false;
    if (!/[A-Z]/.test(password)) return false;
    if (!/[a-z]/.test(password)) return false;
    if (!/[0-9]/.test(password)) return false;
    if (!/[!@#$%^&*()_\-+=\[\]{};:,.<>|\/?]/.test(password)) return false;
    return true;
}