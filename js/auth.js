/**
 * Grupo Pacheco - Simulación de Autenticación Microsoft 365 (auth.js)
 *
 * IMPORTANTE: Esta es una SIMULACIÓN visual para demostración (mockup).
 * Las credenciales viven en el navegador y NO ofrecen seguridad real.
 * En producción, la autenticación debe delegarse a Microsoft Entra ID (MSAL).
 *
 * Se carga en el <head> de index.html y admin.html: si no hay sesión activa,
 * redirige inmediatamente a login.html antes de mostrar el contenido.
 */
(function () {
  const SESSION_KEY = 'pacheco_auth_session';
  const ALLOWED_PAGES = ['index.html', 'sistemas.html', 'quienes-somos.html', 'admin.html'];

  function readSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  const Auth = {
    SESSION_KEY,
    ALLOWED_PAGES,

    getSession: readSession,

    isAuthenticated() {
      const s = readSession();
      return Boolean(s && s.email);
    },

    /** Guarda la sesión: "Mantener sesión iniciada" = localStorage, de lo contrario sessionStorage */
    login(email, remember) {
      const payload = JSON.stringify({ email, name: 'Usuario Grupo Pacheco', ts: Date.now() });
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, payload);
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      window.location.replace('login.html');
    },

    /** Devuelve una página interna segura a la cual volver tras iniciar sesión */
    safeNext(next) {
      if (!next) return 'index.html';
      const page = next.split('#')[0].split('?')[0];
      const hash = next.includes('#') ? '#' + next.split('#')[1] : '';
      return ALLOWED_PAGES.includes(page) ? page + hash : 'index.html';
    },

    guard() {
      if (Auth.isAuthenticated()) return;
      const page = window.location.pathname.split('/').pop() || 'index.html';
      const next = encodeURIComponent(page + window.location.hash);
      window.location.replace('login.html?next=' + next);
    }
  };

  window.PachecoAuth = Auth;

  // Protección automática salvo que el script se cargue con data-guard="false" (login.html)
  const current = document.currentScript;
  if (!current || current.getAttribute('data-guard') !== 'false') {
    Auth.guard();
  }

  // Muestra el correo de la sesión y vincula los botones de "Cerrar sesión"
  document.addEventListener('DOMContentLoaded', () => {
    const session = readSession();
    document.querySelectorAll('[data-auth-email]').forEach(el => {
      el.textContent = session ? session.email : '';
    });
    document.querySelectorAll('[data-auth-logout]').forEach(btn => {
      if (session) btn.setAttribute('title', 'Cerrar sesión (' + session.email + ')');
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        Auth.logout();
      });
    });
  });
})();
