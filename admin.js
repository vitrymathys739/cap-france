// =========================================
// CONNEXION ADMIN VIA /adminlock OU #adminlock
// =========================================
let sessionAdmin = null; // { access_token, expires_at, user }

function estAccesAdminLockActif() {
  const cheminNormalise = window.location.pathname.replace(/\/+$/, "");
  const hash = window.location.hash;
  const params = new URLSearchParams(window.location.search);

  return (
    cheminNormalise === "/adminlock" ||
    cheminNormalise.endsWith("/adminlock") ||
    hash === "#adminlock" ||
    params.get("admin") === "adminlock"
  );
}

function afficherEtatConnexionAdmin(utilisateur) {
  const loginBox = document.getElementById("admin-login-box");
  const sessionBox = document.getElementById("admin-session-box");
  const emailLabel = document.getElementById("admin-user-email");

  if (!loginBox || !sessionBox) return;

  if (utilisateur && utilisateur.email) {
    loginBox.classList.add("cache");
    sessionBox.classList.remove("cache");
    if (emailLabel) emailLabel.textContent = utilisateur.email;
  } else {
    loginBox.classList.remove("cache");
    sessionBox.classList.add("cache");
    if (emailLabel) emailLabel.textContent = "";
  }
}

function definirMessageAdmin(texte, estErreur = false) {
  const msgEl = document.getElementById("admin-message");
  if (!msgEl) return;
  msgEl.textContent = texte;
  msgEl.style.color = estErreur ? "#dc2626" : "#0f172a";
}

async function connecterAdminSupabase(email, password) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.msg || data.error_description || "Identifiants invalides");
  }

  return data;
}

function initialiserPanneauAdmin() {
  const sectionAdmin = document.getElementById("panneau-admin");
  if (!sectionAdmin) return;

  // N'affiche jamais le formulaire si l'URL ne correspond pas à adminlock
  if (!estAccesAdminLockActif()) {
    sectionAdmin.classList.add("cache");
    return;
  }

  sectionAdmin.classList.remove("cache");
  afficherEtatConnexionAdmin(null);

  const formLogin = document.getElementById("form-admin-login");
  const btnLogout = document.getElementById("btn-admin-logout");

  if (formLogin) {
    formLogin.addEventListener("submit", async (e) => {
      e.preventDefault();
      definirMessageAdmin("Connexion en cours...");

      const email = document.getElementById("admin-email").value.trim();
      const password = document.getElementById("admin-password").value;

      try {
        const authData = await connecterAdminSupabase(email, password);
        sessionAdmin = authData;
        formLogin.reset();
        afficherEtatConnexionAdmin(authData.user);
        definirMessageAdmin("Connexion réussie.");
      } catch (err) {
        sessionAdmin = null;
        afficherEtatConnexionAdmin(null);
        definirMessageAdmin(err.message || "Erreur de connexion.", true);
      }
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener("click", () => {
      sessionAdmin = null;
      afficherEtatConnexionAdmin(null);
      definirMessageAdmin("Déconnecté.");
    });
  }
}

document.addEventListener("DOMContentLoaded", initialiserPanneauAdmin);