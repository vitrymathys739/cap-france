// =========================================
// CONFIGURATION SUPABASE
// =========================================
const SUPABASE_URL = "https://rftngkttlgvhsiaknsya.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable___f0C1Yt2FugNPQiG8j_1w_DI17Uz90";
const SUPABASE_TABLE = "points_interet";
const SUPABASE_BUCKET_IMAGES = "lieux-images";

// =========================================
// 1. CARTE 1 : FRANCE À POINTS (VUE GLOBALE)
// =========================================
const carteFrance = L.map('carte-france').setView([46.603354, 1.888334], 5);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap'
}).addTo(carteFrance);

const groupeLieuxFrance = L.layerGroup().addTo(carteFrance);

// =========================================
// 2. BASE DE DONNÉES (CHARGÉE DEPUIS SUPABASE)
// =========================================
// type: "ville" (épingle rouge) | "lieu" (épingle bleue)
// zoom: niveau de zoom par défaut pour une ville (ex. 13 ou 14)
// si villeParente est vide (""), le lieu est hors-ville (visible dès le niveau département)
// si villeParente contient le nom d'une ville, le lieu apparaît au clic sur cette ville (dans la vue département)
let donneesCapFrance = [];

function normaliserListeImages(rawImages) {
  if (Array.isArray(rawImages)) {
    return rawImages.filter((url) => typeof url === "string" && url.trim() !== "");
  }
  if (typeof rawImages === "string" && rawImages.trim() !== "") {
    try {
      const parsed = JSON.parse(rawImages);
      if (Array.isArray(parsed)) {
        return parsed.filter((url) => typeof url === "string" && url.trim() !== "");
      }
    } catch (_) {
      return [rawImages.trim()];
    }
  }
  return [];
}

function genererHtmlImagesPopup(lieu) {
  const listeImages = normaliserListeImages(lieu.images);
  if (listeImages.length === 0) return "";

  const apercus = listeImages
    .map(
      (url) =>
        `<img src="${url}" alt="${lieu.nom}" style="width:100%;max-height:140px;object-fit:cover;border-radius:6px;margin-top:6px;display:block;" loading="lazy" />`
    )
    .join("");

  return `<div class="popup-galerie">${apercus}</div>`;
}

function construireContenuPopupLieu(lieu, prefixeTitre = "") {
  const titre = prefixeTitre ? `${prefixeTitre}${lieu.nom}` : lieu.nom;
  return `<strong>${titre}</strong><br>${lieu.description}${genererHtmlImagesPopup(lieu)}`;
}

async function chargerPointsDepuisSupabase() {
  const url = `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?select=*&order=id.asc`;
  const response = await fetch(url, {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY
    }
  });

  if (!response.ok) {
    throw new Error(`Erreur Supabase : ${response.status}`);
  }

  const lignes = await response.json();

  return lignes
    .map((item) => ({
      id: item.id,
      type: item.type,
      nom: item.nom,
      departement: String(item.departement ?? ""),
      villeParente: item.villeParente ?? item.ville_parente ?? "",
      zoom: item.zoom != null ? Number(item.zoom) : null,
      description: item.description ?? "",
      lat: Number(item.lat),
      lng: Number(item.lng),
      images: normaliserListeImages(item.images)
    }))
    .filter((item) => !Number.isNaN(item.lat) && !Number.isNaN(item.lng));
}

function afficherLieuxSurCarteFrance() {
  groupeLieuxFrance.clearLayers();

  donneesCapFrance
    .filter((item) => item.type === "lieu")
    .forEach((lieu) => {
      const marqueur = L.marker([lieu.lat, lieu.lng], { icon: iconeLieuBleu })
        .bindPopup(construireContenuPopupLieu(lieu));
      groupeLieuxFrance.addLayer(marqueur);
    });
}

// =========================================
// 3. CARTE 2 : RÉGIONS -> DÉPARTEMENTS -> VILLES/LIEUX
// =========================================
const carteRegions = L.map('carte-regions').setView([46.603354, 1.888334], 5);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap'
}).addTo(carteRegions);

const paletteCouleurs = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#6366f1",
  "#14b8a6", "#e11d48", "#0ea5e9"
];

const departementsParRegion = {
  "11": ["75", "77", "78", "91", "92", "93", "94", "95"],
  "24": ["18", "28", "36", "37", "41", "45"],
  "27": ["21", "25", "39", "58", "70", "71", "89", "90"],
  "28": ["14", "27", "50", "61", "76"],
  "32": ["02", "59", "60", "62", "80"],
  "44": ["08", "10", "51", "52", "54", "55", "57", "67", "68", "88"],
  "52": ["44", "49", "53", "72", "85"],
  "53": ["22", "29", "35", "56"],
  "75": ["16", "17", "19", "23", "24", "33", "40", "47", "64", "79", "86", "87"],
  "76": ["09", "11", "12", "30", "31", "32", "34", "46", "48", "65", "66", "81", "82"],
  "84": ["01", "03", "07", "15", "26", "38", "42", "43", "63", "69", "73", "74"],
  "93": ["04", "05", "06", "13", "83", "84"],
  "94": ["2A", "2B"]
};

// Générateur d'épingle SVG personnalisée (forme goutte avec centre évidé)
function creerIconeEpingle(couleurHex, largeur = 32, hauteur = 42) {
  return L.divIcon({
    className: 'marqueur-epingle',
    html: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 84" width="${largeur}" height="${hauteur}" style="filter: drop-shadow(0 3px 5px rgba(0, 0, 0, 0.35)); display: block;">
        <path fill="${couleurHex}" fill-rule="evenodd" d="M32 2C15.43 2 2 15.43 2 32c0 21.5 30 50 30 50s30-28.5 30-50C62 15.43 48.57 2 32 2zm0 43a13 13 0 1 1 0-26 13 13 0 0 1 0 26z"/>
      </svg>
    `,
    iconSize: [largeur, hauteur],
    iconAnchor: [largeur / 2, hauteur],
    popupAnchor: [0, -hauteur + 4]
  });
}

// Icônes personnalisées : Épingle Rouge (Ville) et Épingle Bleue (Lieu/Monument)
const iconeVilleRouge = creerIconeEpingle("#ef4444", 34, 44);
const iconeLieuBleu = creerIconeEpingle("#2563eb", 30, 40);

let coucheRegions = null;
let coucheDepartements = null;
const groupePointsNavigation = L.layerGroup().addTo(carteRegions);
let donneesTousDepartements = null;

// Mémoire de navigation pour le bouton Retour
let niveauActuel = "regions"; // "regions" | "departements" | "departement-zoom" | "ville-zoom"
let memoireRegion = null;
let memoireDepartement = null;

// Bouton retour intelligent
const boutonRetour = L.control({ position: 'topright' });
boutonRetour.onAdd = function () {
  const btn = L.DomUtil.create('button', 'btn-retour-regions');
  btn.style.display = 'none';
  btn.style.padding = '8px 14px';
  btn.style.background = '#0f172a';
  btn.style.color = '#ffffff';
  btn.style.border = 'none';
  btn.style.borderRadius = '8px';
  btn.style.fontWeight = 'bold';
  btn.style.cursor = 'pointer';
  btn.style.boxShadow = '0 2px 8px rgba(0,0,0,0.25)';

  btn.onclick = function (e) {
    L.DomEvent.stopPropagation(e);
    gererRetour();
  };

  return btn;
};
boutonRetour.addTo(carteRegions);

function mettreAJourBoutonRetour(texte) {
  const btn = document.querySelector('.btn-retour-regions');
  if (!btn) return;

  if (!texte) {
    btn.style.display = 'none';
  } else {
    btn.innerHTML = texte;
    btn.style.display = 'block';
  }
}

function gererRetour() {
  if (niveauActuel === "ville-zoom" && memoireDepartement) {
    // On remonte de la ville vers le département
    ouvrirDepartement(memoireDepartement.code, memoireDepartement.bounds);
  } else if (niveauActuel === "departement-zoom" && memoireRegion) {
    // On remonte du département vers la vue de la région
    groupePointsNavigation.clearLayers();
    afficherDepartementsDeLaRegion(memoireRegion.code, memoireRegion.bounds);
  } else {
    // On revient à la France entière (les 13 régions)
    groupePointsNavigation.clearLayers();
    if (coucheDepartements) {
      carteRegions.removeLayer(coucheDepartements);
      coucheDepartements = null;
    }
    if (coucheRegions) {
      coucheRegions.addTo(carteRegions);
      carteRegions.setView([46.603354, 1.888334], 5);
    }
    niveauActuel = "regions";
    mettreAJourBoutonRetour(null);
  }
}

// Étape A : Afficher les départements d'une région
function afficherDepartementsDeLaRegion(codeRegion, limitesRegion) {
  if (!donneesTousDepartements) return;

  memoireRegion = { code: codeRegion, bounds: limitesRegion };
  niveauActuel = "departements";

  const codesDeps = departementsParRegion[codeRegion] || [];
  const depsFiltres = {
    type: "FeatureCollection",
    features: donneesTousDepartements.features.filter(f => codesDeps.includes(f.properties.code))
  };

  if (coucheRegions) carteRegions.removeLayer(coucheRegions);
  if (coucheDepartements) carteRegions.removeLayer(coucheDepartements);
  groupePointsNavigation.clearLayers();

  let i = 0;
  coucheDepartements = L.geoJSON(depsFiltres, {
    style: function () {
      const couleur = paletteCouleurs[i % paletteCouleurs.length];
      i++;
      return {
        fill: true,
        fillColor: couleur,
        weight: 2,
        opacity: 1,
        color: '#ffffff',
        fillOpacity: 0.65
      };
    },
    onEachFeature: function (feature, layer) {
      const codeDep = feature.properties.code;
      const nomDep = feature.properties.nom;
      layer.bindTooltip(`${nomDep} (${codeDep})`, { sticky: true });

      layer.on({
        mouseover: e => e.target.setStyle({ fillOpacity: 0.85, weight: 3 }),
        mouseout: e => e.target.setStyle({ fillOpacity: 0.65, weight: 2 }),
        click: e => ouvrirDepartement(codeDep, e.target.getBounds())
      });
    }
  }).addTo(carteRegions);

  carteRegions.fitBounds(limitesRegion);
  mettreAJourBoutonRetour('⬅️ Retour aux régions');
}

// Étape B : Zoomer sur un département + retirer sa couleur + afficher Villes (rouge) et Lieux hors-ville (bleu)
function ouvrirDepartement(codeDep, boundsDep) {
  memoireDepartement = { code: codeDep, bounds: boundsDep };
  niveauActuel = "departement-zoom";
  groupePointsNavigation.clearLayers();

  // Rétablit la couche des départements si elle avait été retirée lors d'une sélection de ville
  if (coucheDepartements && !carteRegions.hasLayer(coucheDepartements)) {
    coucheDepartements.addTo(carteRegions);
  }

  // Enlève la couleur de remplissage du département sélectionné pour voir le fond de carte
  if (coucheDepartements) {
    coucheDepartements.eachLayer(layer => {
      if (layer.feature.properties.code === codeDep) {
        layer.setStyle({
          fill: false,
          fillOpacity: 0,
          weight: 2.5,
          opacity: 1,
          color: '#334155'
        });
      } else {
        layer.setStyle({
          fill: true,
          fillOpacity: 0.55,
          weight: 1,
          opacity: 1,
          color: '#ffffff'
        });
      }
    });
  }

  // 1. Placer les épingles ROUGES (Villes du département)
  const villesDuDep = donneesCapFrance.filter(d => d.departement === codeDep && d.type === "ville");
  villesDuDep.forEach(ville => {
    const marqueurVille = L.marker([ville.lat, ville.lng], { icon: iconeVilleRouge })
      .bindTooltip(`🔴 Ville : ${ville.nom} (cliquer pour explorer)`, { direction: 'top' });

    marqueurVille.on('click', () => ouvrirVille(ville));
    groupePointsNavigation.addLayer(marqueurVille);
  });

  // 2. Placer les épingles BLEUES hors-ville (Lieux isolés du département)
  const lieuxHorsVille = donneesCapFrance.filter(
    d => d.departement === codeDep && d.type === "lieu" && !d.villeParente
  );
  lieuxHorsVille.forEach(lieu => {
    const marqueurLieu = L.marker([lieu.lat, lieu.lng], { icon: iconeLieuBleu })
      .bindPopup(construireContenuPopupLieu(lieu, "🔵 "));
    groupePointsNavigation.addLayer(marqueurLieu);
  });

  carteRegions.fitBounds(boundsDep);
  mettreAJourBoutonRetour('⬅️ Retour au département');
}

// Étape C : Zoomer sur une ville (l'épingle rouge disparaît) + afficher uniquement ses épingles BLEUES
function ouvrirVille(ville) {
  niveauActuel = "ville-zoom";

  // Efface tous les marqueurs du département (dont l'épingle rouge de la ville cliquée)
  groupePointsNavigation.clearLayers();

  // Retire la sélection/couche du département lorsqu'une ville est sélectionnée
  if (coucheDepartements && carteRegions.hasLayer(coucheDepartements)) {
    carteRegions.removeLayer(coucheDepartements);
  }

  // Tous les points bleus appartenant à cette ville (sans recréer l'épingle rouge)
  const lieuxDeLaVille = donneesCapFrance.filter(
    d => d.type === "lieu" && d.villeParente === ville.nom
  );

  const zoomVille = ville.zoom ?? 13;
  const limitesVille = [];

  lieuxDeLaVille.forEach(lieu => {
    const marqueurLieu = L.marker([lieu.lat, lieu.lng], { icon: iconeLieuBleu })
      .bindPopup(construireContenuPopupLieu(lieu, "🔵 "));
    groupePointsNavigation.addLayer(marqueurLieu);
    limitesVille.push([lieu.lat, lieu.lng]);
  });

  if (limitesVille.length > 1) {
    carteRegions.fitBounds(limitesVille, { padding: [40, 40], maxZoom: zoomVille });
  } else if (limitesVille.length === 1) {
    carteRegions.setView(limitesVille[0], zoomVille);
  } else {
    carteRegions.setView([ville.lat, ville.lng], zoomVille);
  }

  mettreAJourBoutonRetour(`⬅️ Retour au département (${ville.departement})`);
}

// Chargement initial des GeoJSON + données Supabase en parallèle
Promise.all([
  fetch('https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/regions-version-simplifiee.geojson').then(r => {
    if (!r.ok) throw new Error(`Erreur chargement régions : ${r.status}`);
    return r.json();
  }),
  fetch('https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson').then(r => {
    if (!r.ok) throw new Error(`Erreur chargement départements : ${r.status}`);
    return r.json();
  }),
  chargerPointsDepuisSupabase()
])
  .then(([donneesRegions, donneesDeps, pointsSupabase]) => {
    donneesTousDepartements = donneesDeps;
    donneesCapFrance = pointsSupabase;

    // Remplit la Carte 1 et la liste de modification admin une fois les points reçus
    afficherLieuxSurCarteFrance();
    peuplerListeModificationAdmin();

    let indexCouleur = 0;
    coucheRegions = L.geoJSON(donneesRegions, {
      style: function () {
        const couleur = paletteCouleurs[indexCouleur % paletteCouleurs.length];
        indexCouleur++;
        return {
          fillColor: couleur,
          weight: 2,
          opacity: 1,
          color: '#ffffff',
          fillOpacity: 0.65
        };
      },
      onEachFeature: function (feature, layer) {
        const nomRegion = feature.properties.nom;
        const codeRegion = feature.properties.code;
        layer.bindTooltip(nomRegion, { sticky: true });

        layer.on({
          mouseover: e => e.target.setStyle({ fillOpacity: 0.85, weight: 3 }),
          mouseout: e => e.target.setStyle({ fillOpacity: 0.65, weight: 2 }),
          click: e => afficherDepartementsDeLaRegion(codeRegion, e.target.getBounds())
        });
      }
    }).addTo(carteRegions);
  })
  .catch(erreur => {
    console.error('Impossible de charger les données initiales :', erreur);
  });

// =========================================
// 4. GESTION DES ONGLETS
// =========================================
const btnFrance = document.getElementById('btn-tab-france');
const btnRegions = document.getElementById('btn-tab-regions');
const divFrance = document.getElementById('carte-france');
const divRegions = document.getElementById('carte-regions');

btnFrance.addEventListener('click', () => {
  btnFrance.classList.add('actif');
  btnRegions.classList.remove('actif');
  divFrance.classList.remove('cache');
  divRegions.classList.add('cache');
  setTimeout(() => {
    carteFrance.invalidateSize();
  }, 50);
});

btnRegions.addEventListener('click', () => {
  btnRegions.classList.add('actif');
  btnFrance.classList.remove('actif');
  divRegions.classList.remove('cache');
  divFrance.classList.add('cache');
  setTimeout(() => {
    carteRegions.invalidateSize();
  }, 50);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    carteFrance.invalidateSize();
    carteRegions.invalidateSize();
  }, 50);
});

// =========================================
// 5. CONNEXION ADMIN (/adminlock ou #adminlock)
// =========================================
let sessionAdmin = null; // { access_token, expires_at, user }

function estAccesAdminLockActif() {
  const cheminNormalise = window.location.pathname.replace(/\/+$/, "");
  const params = new URLSearchParams(window.location.search);

  return (
    cheminNormalise === "/adminlock" ||
    cheminNormalise.endsWith("/adminlock") ||
    window.location.hash === "#adminlock" ||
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

function definirMessageAjoutAdmin(texte, estErreur = false) {
  const el = document.getElementById("admin-ajout-message");
  if (!el) return;
  el.textContent = texte;
  el.style.color = estErreur ? "#dc2626" : "#15803d";
}

function definirMessageModifAdmin(texte, estErreur = false) {
  const el = document.getElementById("admin-modif-message");
  if (!el) return;
  el.textContent = texte;
  el.style.color = estErreur ? "#dc2626" : "#15803d";
}

function peuplerListeModificationAdmin() {
  const select = document.getElementById("select-point-modifier");
  if (!select) return;

  const valeurActuelle = select.value;
  select.innerHTML = '<option value="">-- Sélectionner un point --</option>';

  donneesCapFrance.forEach((point) => {
    const option = document.createElement("option");
    option.value = String(point.id);
    const repere = point.type === "ville" ? "🔴" : "🔵";
    option.textContent = `${repere} ${point.nom} (${point.departement})`;
    select.appendChild(option);
  });

  if (valeurActuelle) {
    select.value = valeurActuelle;
  }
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

async function uploaderImagesLieuSupabase(files, accessToken) {
  if (!files || files.length === 0) return [];

  const urls = [];

  for (const fichier of Array.from(files)) {
    const ext = fichier.name.split(".").pop()?.toLowerCase() || "jpg";
    const nomUnique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const cheminObjet = `lieux/${nomUnique}`;
    const uploadUrl = `${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET_IMAGES}/${cheminObjet}`;

    const res = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": fichier.type || "application/octet-stream",
        "x-upsert": "false"
      },
      body: fichier
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || data.error || `Erreur upload image (${res.status})`);
    }

    urls.push(`${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET_IMAGES}/${cheminObjet}`);
  }

  return urls;
}

async function insererPointSupabase(payload, accessToken) {
  const url = `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.msg || `Erreur INSERT Supabase (${res.status})`);
  }

  return data;
}

async function mettreAJourPointSupabase(id, payload, accessToken) {
  const url = `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?id=eq.${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.msg || `Erreur PATCH Supabase (${res.status})`);
  }

  return data;
}

async function supprimerPointSupabase(id, accessToken) {
  const url = `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?id=eq.${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${accessToken}`,
      Prefer: "return=representation"
    }
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.msg || `Erreur DELETE Supabase (${res.status})`);
  }

  return data;
}

async function rafraichirPointsCartes() {
  donneesCapFrance = await chargerPointsDepuisSupabase();
  afficherLieuxSurCarteFrance();
  peuplerListeModificationAdmin();

  if (niveauActuel === "departement-zoom" && memoireDepartement) {
    ouvrirDepartement(memoireDepartement.code, memoireDepartement.bounds);
  }
}

// =========================================
// 6. BOUTON ADMIN : ENREGISTRER LA VUE
// =========================================
const ControleEnregistrerVue = L.Control.extend({
  options: {
    position: 'topright'
  },

  onAdd: function (carteCible) {
    const btn = L.DomUtil.create('button', 'btn-admin-enregistrer-vue');
    btn.type = 'button';
    btn.title = 'Capturer lat, lng et zoom de la vue actuelle';
    btn.textContent = '📌 Enregistrer la vue';

    btn.style.padding = '7px 11px';
    btn.style.background = '#1d4ed8';
    btn.style.color = '#ffffff';
    btn.style.border = 'none';
    btn.style.borderRadius = '8px';
    btn.style.fontWeight = '600';
    btn.style.fontSize = '0.85rem';
    btn.style.cursor = 'pointer';
    btn.style.boxShadow = '0 2px 8px rgba(15, 23, 42, 0.25)';

    L.DomEvent.disableClickPropagation(btn);
    L.DomEvent.on(btn, 'click', (e) => {
      L.DomEvent.stopPropagation(e);
      capturerVueCarteDansFormulaire(carteCible);
    });

    return btn;
  }
});

const controleVueFrance = new ControleEnregistrerVue();
const controleVueRegions = new ControleEnregistrerVue();
let controlesVueAjoutes = false;

function capturerVueCarteDansFormulaire(carteCible) {
  if (!sessionAdmin || !sessionAdmin.access_token) {
    definirMessageAjoutAdmin("Connecte-toi d'abord en admin pour capturer la vue.", true);
    return;
  }

  const centre = carteCible.getCenter();
  const zoomActuel = carteCible.getZoom();

  const latArrondi = Number(centre.lat.toFixed(6));
  const lngArrondi = Number(centre.lng.toFixed(6));

  const champLat = document.getElementById("point-lat");
  const champLng = document.getElementById("point-lng");
  const champZoom = document.getElementById("point-zoom");

  if (champLat) champLat.value = latArrondi;
  if (champLng) champLng.value = lngArrondi;
  if (champZoom) champZoom.value = zoomActuel;

  definirMessageAjoutAdmin(
    `Vue capturée : lat=${latArrondi}, lng=${lngArrondi}, zoom=${zoomActuel}. Tu peux enregistrer dans Supabase.`,
    false
  );
}

function mettreAJourVisibiliteBoutonVueAdmin() {
  const estConnecte = Boolean(sessionAdmin && sessionAdmin.access_token);

  if (estConnecte && !controlesVueAjoutes) {
    carteFrance.addControl(controleVueFrance);
    carteRegions.addControl(controleVueRegions);
    controlesVueAjoutes = true;
  } else if (!estConnecte && controlesVueAjoutes) {
    carteFrance.removeControl(controleVueFrance);
    carteRegions.removeControl(controleVueRegions);
    controlesVueAjoutes = false;
  }
}

function synchroniserAffichageAdminLock() {
  const sectionAdmin = document.getElementById("panneau-admin");
  if (!sectionAdmin) return;

  if (estAccesAdminLockActif()) {
    sectionAdmin.classList.remove("cache");
    afficherEtatConnexionAdmin(sessionAdmin?.user || null);
    setTimeout(() => {
      carteFrance.invalidateSize();
      carteRegions.invalidateSize();
    }, 50);
  } else {
    sectionAdmin.classList.add("cache");
  }
}

function initialiserPanneauAdmin() {
  const formLogin = document.getElementById("form-admin-login");
  const btnLogout = document.getElementById("btn-admin-logout");
  const formAjout = document.getElementById("form-admin-ajout");
  const selectModif = document.getElementById("select-point-modifier");
  const formModif = document.getElementById("form-admin-modification");
  const btnCapturerModif = document.getElementById("btn-modif-capturer-vue");
  const btnSupprimer = document.getElementById("btn-admin-supprimer");

  peuplerListeModificationAdmin();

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
        mettreAJourVisibiliteBoutonVueAdmin();
        definirMessageAdmin("Connexion réussie.");
      } catch (err) {
        sessionAdmin = null;
        afficherEtatConnexionAdmin(null);
        mettreAJourVisibiliteBoutonVueAdmin();
        definirMessageAdmin(err.message || "Erreur de connexion.", true);
      }
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener("click", () => {
      sessionAdmin = null;
      afficherEtatConnexionAdmin(null);
      mettreAJourVisibiliteBoutonVueAdmin();
      definirMessageAdmin("Déconnecté.");
    });
  }

  if (formAjout) {
    formAjout.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!sessionAdmin || !sessionAdmin.access_token) {
        definirMessageAjoutAdmin("Session expirée ou manquante : reconnecte-toi d'abord.", true);
        return;
      }

      const type = document.getElementById("point-type").value;
      const nom = document.getElementById("point-nom").value.trim();
      const departement = document.getElementById("point-departement").value.trim();
      const villeParente = type === "ville"
        ? ""
        : document.getElementById("point-ville-parente").value.trim();
      const zoomRaw = document.getElementById("point-zoom").value.trim();
      const zoom = zoomRaw === "" ? null : Number(zoomRaw);
      const lat = Number(document.getElementById("point-lat").value);
      const lng = Number(document.getElementById("point-lng").value);
      const description = document.getElementById("point-description").value.trim();
      const inputImages = document.getElementById("point-images");

      if (!nom || !departement || Number.isNaN(lat) || Number.isNaN(lng)) {
        definirMessageAjoutAdmin("Vérifie le nom, le département et les coordonnées.", true);
        return;
      }

      definirMessageAjoutAdmin("Envoi des images et enregistrement...", false);

      try {
        const urlsImages = await uploaderImagesLieuSupabase(
          inputImages?.files,
          sessionAdmin.access_token
        );

        await insererPointSupabase(
          {
            type,
            nom,
            departement,
            ville_parente: villeParente,
            zoom,
            description,
            lat,
            lng,
            images: urlsImages
          },
          sessionAdmin.access_token
        );

        formAjout.reset();
        await rafraichirPointsCartes();
        definirMessageAjoutAdmin("Point et images enregistrés, cartes mises à jour.", false);
      } catch (err) {
        definirMessageAjoutAdmin(err.message || "Impossible d'ajouter le point.", true);
      }
    });
  }

  if (selectModif && formModif) {
    selectModif.addEventListener("change", () => {
      const point = donneesCapFrance.find((item) => String(item.id) === selectModif.value);
      if (!point) {
        formModif.classList.add("cache");
        return;
      }

      formModif.classList.remove("cache");
      document.getElementById("modif-point-id").value = point.id;
      document.getElementById("modif-point-type").value = point.type;
      document.getElementById("modif-point-nom").value = point.nom;
      document.getElementById("modif-point-departement").value = point.departement;
      document.getElementById("modif-point-ville-parente").value = point.villeParente || "";
      document.getElementById("modif-point-zoom").value = point.zoom ?? "";
      document.getElementById("modif-point-lat").value = point.lat;
      document.getElementById("modif-point-lng").value = point.lng;
      document.getElementById("modif-point-description").value = point.description || "";
      const inputModifImages = document.getElementById("modif-point-images");
      if (inputModifImages) inputModifImages.value = "";
      definirMessageModifAdmin("");
    });
  }

  if (btnCapturerModif) {
    btnCapturerModif.addEventListener("click", () => {
      const carteActive = !divRegions.classList.contains("cache") ? carteRegions : carteFrance;
      const centre = carteActive.getCenter();
      const zoomActuel = carteActive.getZoom();

      document.getElementById("modif-point-lat").value = Number(centre.lat.toFixed(6));
      document.getElementById("modif-point-lng").value = Number(centre.lng.toFixed(6));
      document.getElementById("modif-point-zoom").value = zoomActuel;
      definirMessageModifAdmin(
        `Nouvelle vue copiée : lat=${centre.lat.toFixed(6)}, lng=${centre.lng.toFixed(6)}, zoom=${zoomActuel}.`
      );
    });
  }

  if (formModif) {
    formModif.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!sessionAdmin || !sessionAdmin.access_token) {
        definirMessageModifAdmin("Session expirée ou manquante : reconnecte-toi d'abord.", true);
        return;
      }

      const id = document.getElementById("modif-point-id").value;
      const pointExistant = donneesCapFrance.find((item) => String(item.id) === String(id));
      const type = document.getElementById("modif-point-type").value;
      const nom = document.getElementById("modif-point-nom").value.trim();
      const departement = document.getElementById("modif-point-departement").value.trim();
      const villeParente = type === "ville"
        ? ""
        : document.getElementById("modif-point-ville-parente").value.trim();
      const zoomRaw = document.getElementById("modif-point-zoom").value.trim();
      const zoom = zoomRaw === "" ? null : Number(zoomRaw);
      const lat = Number(document.getElementById("modif-point-lat").value);
      const lng = Number(document.getElementById("modif-point-lng").value);
      const description = document.getElementById("modif-point-description").value.trim();
      const inputModifImages = document.getElementById("modif-point-images");

      if (!id || !nom || !departement || Number.isNaN(lat) || Number.isNaN(lng)) {
        definirMessageModifAdmin("Vérifie les champs obligatoires avant d'enregistrer.", true);
        return;
      }

      definirMessageModifAdmin("Mise à jour et envoi des images en cours...");

      try {
        const nouvellesImages = await uploaderImagesLieuSupabase(
          inputModifImages?.files,
          sessionAdmin.access_token
        );
        const imagesFinales = [
          ...(pointExistant?.images || []),
          ...nouvellesImages
        ];

        await mettreAJourPointSupabase(
          id,
          {
            type,
            nom,
            departement,
            ville_parente: villeParente,
            zoom,
            description,
            lat,
            lng,
            images: imagesFinales
          },
          sessionAdmin.access_token
        );

        if (inputModifImages) inputModifImages.value = "";
        await rafraichirPointsCartes();
        definirMessageModifAdmin("Point mis à jour dans Supabase et sur les cartes.");
      } catch (err) {
        definirMessageModifAdmin(err.message || "Erreur lors de la modification.", true);
      }
    });
  }

  if (btnSupprimer && formModif && selectModif) {
    btnSupprimer.addEventListener("click", async () => {
      if (!sessionAdmin || !sessionAdmin.access_token) {
        definirMessageModifAdmin("Session expirée ou manquante : reconnecte-toi d'abord.", true);
        return;
      }

      const id = document.getElementById("modif-point-id")?.value;
      const nom = document.getElementById("modif-point-nom")?.value || "ce point";

      if (!id) {
        definirMessageModifAdmin("Aucun point sélectionné.", true);
        return;
      }

      const confirme = window.confirm(`Supprimer définitivement « ${nom} » de Supabase ?`);
      if (!confirme) return;

      definirMessageModifAdmin("Suppression en cours...", false);

      try {
        await supprimerPointSupabase(id, sessionAdmin.access_token);
        formModif.reset();
        formModif.classList.add("cache");
        selectModif.value = "";
        await rafraichirPointsCartes();
        definirMessageModifAdmin("Point supprimé et cartes mises à jour.", false);
      } catch (err) {
        definirMessageModifAdmin(err.message || "Erreur lors de la suppression.", true);
      }
    });
  }

  synchroniserAffichageAdminLock();
}

// Exécution immédiate si le DOM est déjà chargé, sinon au DOMContentLoaded
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialiserPanneauAdmin);
} else {
  initialiserPanneauAdmin();
}

// Met à jour l'affichage si tu ajoutes/retires #adminlock dans l'URL
window.addEventListener("hashchange", synchroniserAffichageAdminLock);