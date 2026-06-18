// ════════════════════════════════════════════════════════════════
// PERMISOS POR ROL — Frontend
// Define qué vistas puede ver cada rol.
// Las vistas se identifican por el nombre del archivo HTML.
// ════════════════════════════════════════════════════════════════

const PERMISOS_VISTAS = {
  'administrador': [
    'inicio.html',
    'ofiAlumnos.html',
    'cursos/cursos_general.html',
    'cursos/cursos_detalles.html',
    'gestionAcademica/general.html',
    'gestionAcademica/profesores.html',
    'gestionUsuarios.html',
    'bitacora.html',
    'config.html',
    'perfil.html',
  ],
  'profesor': [
    'inicio.html',
    'ofiAlumnos.html',
    'cursos/cursos_general.html',
    'cursos/cursos_detalles.html',
    'gestionAcademica/general.html',
    'gestionAcademica/profesores.html',
    'perfil.html',
  ],
  'auditor': [
    'inicio.html',
    'bitacora.html',
    'perfil.html',
  ],
  'preceptor': [
    'inicio.html',
    'ofiAlumnos.html',
    'cursos/cursos_general.html',
    'cursos/cursos_detalles.html',
    'gestionAcademica/general.html',
    'gestionAcademica/profesores.html',
    'perfil.html',
  ],
  'soporte': [
    'inicio.html',
    'gestionUsuarios.html',
    'config.html',
    'perfil.html',
  ],
};

function obtenerRolActual() {
  try {
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
    return usuario.rol ? usuario.rol.toLowerCase() : null;
  } catch {
    return null;
  }
}

function puedeAcceder(vista) {
  const rol = obtenerRolActual();
  if (!rol) return false;
  const permitidas = PERMISOS_VISTAS[rol] || [];
  return permitidas.some(v => vista.endsWith(v));
}

function aplicarPermisosNav() {
  const rol = obtenerRolActual();
  if (!rol) return;
  const permitidas = PERMISOS_VISTAS[rol] || [];

  const links = document.querySelectorAll('nav a[onclick]');
  links.forEach(link => {
    const onclick = link.getAttribute('onclick') || '';
    const match = onclick.match(/cargarVista\(['"](.+?)['"]\)/);
    if (!match) return;
    const vista = match[1];
    const permitido = permitidas.some(v => vista.endsWith(v));
    if (!permitido) {
      link.style.display = 'none';
    }
  });
}

function protegerVista(vistaActual) {
  if (!puedeAcceder(vistaActual)) {
    if (window.top && typeof window.top.cargarVista === 'function') {
      alert('No tenés permiso para acceder a esta sección.');
      window.top.cargarVista('inicio.html');
    } else {
      window.location.href = '/';
    }
  }
}