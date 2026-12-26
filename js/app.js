// =========================================
// 1. CARTE 1 : FRANCE À POINTS
// =========================================
const carteFrance = L.map('carte-france').setView([46.603354, 1.888334], 5);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap'
}).addTo(carteFrance);

const mesPoints = [
  { nom: "Basilique de Fourvière", ville: "Lyon (69)", description: "Vue panoramique sur toute la ville.", lat: 45.7623, lng: 4.8226 },
  { nom: "La Dune du Pilat", ville: "La Teste-de-Buch (33)", description: "La plus haute dune d'Europe.", lat: 44.5897, lng: -1.2133 },
  { nom: "Remparts de Saint-Malo", ville: "Saint-Malo (35)", description: "Balade au-dessus des plages.", lat: 48.6493, lng: -2.0257 }
];

mesPoints.forEach(point => {
  L.marker([point.lat, point.lng])
    .addTo(carteFrance)
    .bindPopup(`<strong>${point.nom}</strong><br><em>${point.ville}</em><br>${point.description}`);
});

// =========================================
// 2. CARTE 2 : RÉGIONS ET DÉPARTEMENTS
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

// Correspondance officielle entre le code de chaque région et les codes de ses départements
const departementsParRegion = {
  "11": ["75", "77", "78", "91", "92", "93", "94", "95"], // Île-de-France
  "24": ["18", "28", "36", "37", "41", "45"], // Centre-Val de Loire
  "27": ["21", "25", "39", "58", "70", "71", "89", "90"], // Bourgogne-Franche-Comté
  "28": ["14", "27", "50", "61", "76"], // Normandie
  "32": ["02", "59", "60", "62", "80"], // Hauts-de-France
  "44": ["08", "10", "51", "52", "54", "55", "57", "67", "68", "88"], // Grand Est
  "52": ["44", "49", "53", "72", "85"], // Pays de la Loire
  "53": ["22", "29", "35", "56"], // Bretagne
  "75": ["16", "17", "19", "23", "24", "33", "40", "47", "64", "79", "86", "87"], // Nouvelle-Aquitaine
  "76": ["09", "11", "12", "30", "31", "32", "34", "46", "48", "65", "66", "81", "82"], // Occitanie
  "84": ["01", "03", "07", "15", "26", "38", "42", "43", "63", "69", "73", "74"], // Auvergne-Rhône-Alpes
  "93": ["04", "05", "06", "13", "83", "84"], // Provence-Alpes-Côte d'Azur
  "94": ["2A", "2B"] // Corse
};

let coucheRegions = null;
let coucheDepartements = null;
let donneesTousDepartements = null;

// Bouton flottant "Retour aux régions" sur la carte
const boutonRetour = L.control({ position: 'topright' });
boutonRetour.onAdd = function () {
  const btn = L.DomUtil.create('button', 'btn-retour-regions');
  btn.innerHTML = '⬅️ Retour aux régions';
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
    revenirAuxRegions();
  };
  return btn;
};
boutonRetour.addTo(carteRegions);

function revenirAuxRegions() {
  if (coucheDepartements) {
    carteRegions.removeLayer(coucheDepartements);
    coucheDepartements = null;
  }
  if (coucheRegions) {
    coucheRegions.addTo(carteRegions);
    carteRegions.setView([46.603354, 1.888334], 5);
  }
  document.querySelector('.btn-retour-regions').style.display = 'none';
}

function afficherDepartementsDeLaRegion(codeRegion, limitesRegion) {
  if (!donneesTousDepartements) return;

  const codesDeps = departementsParRegion[codeRegion] || [];
  const depsFiltres = {
    type: "FeatureCollection",
    features: donneesTousDepartements.features.filter(f => codesDeps.includes(f.properties.code))
  };

  // Masque la couche des régions
  if (coucheRegions) {
    carteRegions.removeLayer(coucheRegions);
  }

  // Supprime d'éventuels anciens départements
  if (coucheDepartements) {
    carteRegions.removeLayer(coucheDepartements);
  }

  let i = 0;
  coucheDepartements = L.geoJSON(depsFiltres, {
    style: function () {
      const couleur = paletteCouleurs[i % paletteCouleurs.length];
      i++;
      return {
        fillColor: couleur,
        weight: 2,
        opacity: 1,
        color: '#ffffff',
        fillOpacity: 0.7
      };
    },
    onEachFeature: function (feature, layer) {
      layer.bindPopup(`<strong>${feature.properties.nom} (${feature.properties.code})</strong>`);
      layer.on({
        mouseover: e => e.target.setStyle({ fillOpacity: 0.9, weight: 3 }),
        mouseout: e => e.target.setStyle({ fillOpacity: 0.7, weight: 2 }),
        click: e => carteRegions.fitBounds(e.target.getBounds())
      });
    }
  }).addTo(carteRegions);

  carteRegions.fitBounds(limitesRegion);
  document.querySelector('.btn-retour-regions').style.display = 'block';
}

// Chargement des deux fichiers GeoJSON (Régions + Départements)
Promise.all([
  fetch('https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/regions-version-simplifiee.geojson').then(r => r.json()),
  fetch('https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson').then(r => r.json())
]).then(([donneesRegions, donneesDeps]) => {
  donneesTousDepartements = donneesDeps;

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
});

// =========================================
// 3. GESTION DES ONGLETS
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
  carteFrance.invalidateSize();
});

btnRegions.addEventListener('click', () => {
  btnRegions.classList.add('actif');
  btnFrance.classList.remove('actif');
  divRegions.classList.remove('cache');
  divFrance.classList.add('cache');
  carteRegions.invalidateSize();
});

window.addEventListener('load', () => {
  carteFrance.invalidateSize();
});
