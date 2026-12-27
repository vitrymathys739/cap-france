// =========================================
// CONFIGURATION SUPABASE
// =========================================
const SUPABASE_URL = "https://rftngkttlgvhsiaknsya.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable___f0C1Yt2FugNPQiG8j_1w_DI17Uz90";
const SUPABASE_TABLE = "points_interet";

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
      lng: Number(item.lng)
    }))
    .filter((item) => !Number.isNaN(item.lat) && !Number.isNaN(item.lng));
}

function afficherLieuxSurCarteFrance() {
  groupeLieuxFrance.clearLayers();

  donneesCapFrance
    .filter((item) => item.type === "lieu")
    .forEach((lieu) => {
      const marqueur = L.marker([lieu.lat, lieu.lng], { icon: iconeLieuBleu })
        .bindPopup(`<strong>${lieu.nom}</strong><br>${lieu.description}`);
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
      .bindPopup(`<strong>🔵 ${lieu.nom}</strong><br>${lieu.description}`);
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
      .bindPopup(`<strong>🔵 ${lieu.nom}</strong><br>${lieu.description}`);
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

    // Remplit la Carte 1 une fois les points reçus de Supabase
    afficherLieuxSurCarteFrance();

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