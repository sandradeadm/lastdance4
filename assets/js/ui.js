// =========================
// Mostrar/Ocultar contraseña
// =========================
function togglePassword() {
  const passwordInput = document.getElementById("password");
  const toggleButton = document.querySelector(".toggle-password");
  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    toggleButton.textContent = "Ocultar";
  } else {
    passwordInput.type = "password";
    toggleButton.textContent = "Mostrar";
  }
}

// =========================
// Cargar vistas en el iframe
// =========================
function cargarVista(pagina) {
  const iframe = document.getElementById("contenido");

  // Reset INMEDIATO de altura antes de cambiar la vista
  iframe.style.height = "";          // quita el height inline
  iframe.style.minHeight = "100vh";  // garantiza al menos 1 pantalla

  // Scroll al tope instantáneo
  window.scrollTo(0, 0);

  iframe.classList.remove("fade");
  iframe.classList.add("fade-out");

  localStorage.setItem("vistaActual", pagina);

  setTimeout(() => {
    iframe.src = `views/${pagina}`;
    iframe.classList.remove("fade-out");
    iframe.classList.add("fade");
  }, 200);
}

// =========================
// Ajuste dinámico del iframe
// =========================
const iframe = document.getElementById("contenido");

function medirYAplicarAltura() {
  try {
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    if (!doc || !doc.body) return;

    const body = doc.body;
    const html = doc.documentElement;
    const altura = Math.max(
      body.scrollHeight || 0,
      body.offsetHeight || 0,
      html.scrollHeight || 0,
      html.offsetHeight || 0
    );

    if (altura < 50) return; // ignorar si el doc aún no tiene contenido real

    iframe.style.height = altura + "px";
    iframe.style.minHeight = "";  // limpia el minHeight una vez que tenemos altura real

  } catch (e) {
    console.warn("No se pudo medir altura del iframe:", e);
  }
}

let primeraCarga = true;

iframe.addEventListener("load", () => {
  if (!primeraCarga) {
    iframe.classList.remove("fade");
    void iframe.offsetWidth;
    iframe.classList.add("fade");
  }
  primeraCarga = false;

  // Reset de altura al cargar nueva vista
  iframe.style.height = "";
  iframe.style.minHeight = "100vh";

  // Ajuste inicial
  setTimeout(medirYAplicarAltura, 150);

  // Burst de ajustes para contenido dinámico (fetch, imágenes, etc.)
  let repeticiones = 0;
  const burst = setInterval(() => {
    medirYAplicarAltura();
    if (++repeticiones >= 10) clearInterval(burst);
  }, 200);

  try {
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    if (doc) {
      if (doc.fonts?.ready) doc.fonts.ready.then(medirYAplicarAltura);
      Array.from(doc.images || []).forEach(img => {
        img.addEventListener("load", medirYAplicarAltura, { passive: true });
      });
    }
  } catch(e) {}
});

// =========================
// Escucha mensajes desde las vistas
// =========================
window.addEventListener("message", (event) => {
  // Ajuste de altura manual desde la vista
  if (event.data?.tipo === "ajustarAltura" && typeof event.data.altura === "number") {
    if (event.data.altura < 50) return;
    iframe.style.height = event.data.altura + "px";
    iframe.style.minHeight = "";
  }

  // Scroll al tope cuando se abre un modal desde el iframe
  if (event.data?.tipo === "scrollToTop") {
    const rect = iframe.getBoundingClientRect();
    const iframeTop = rect.top + (window.pageYOffset || document.documentElement.scrollTop);
    window.scrollTo({ top: iframeTop, behavior: "smooth" });
  }
});

// =========================
// Restaurar última vista
// =========================
document.addEventListener("DOMContentLoaded", () => {
  const ultimaVista = localStorage.getItem("vistaActual") || "inicio.html";
  document.getElementById("contenido").src = `views/${ultimaVista}`;
});

// =========================
// Cargar íconos SVG
// =========================
fetch('/assets/icons/iconos.svg')
  .then(res => res.text())
  .then(data => {
    document.getElementById('svg-sprite').innerHTML = data;
  });