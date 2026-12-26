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
// 2. CARTE 2 : RÉGIONS COLORÉES
// =========================================
const carteRegions = L.map('carte-regions').setView([46.603354, 1.888334], 5);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap'
}).addTo(carteRegions);

// Palette de couleurs distinctes pour les régions
const paletteCouleurs = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#6366f1",
  "#14b8a6", "#e11d48", "#0ea5e9"
];

let indexCouleur = 0;

// Chargement des contours officiels des régions françaises (GeoJSON)
// Chargement des contours officiels des régions françaises (GeoJSON)
fetch('https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/regions-version-simplifiee.geojson')
  .then(reponse => reponse.json())
  .then(donneesRegions => {
    L.geoJSON(donneesRegions, {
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
        layer.bindPopup(`<strong>Région : ${nomRegion}</strong>`);

        // Effet au survol et zoom au clic
        layer.on({
          mouseover: function (e) {
            e.target.setStyle({ fillOpacity: 0.85, weight: 3 });
          },
          mouseout: function (e) {
            e.target.setStyle({ fillOpacity: 0.65, weight: 2 });
          },
          click: function (e) {
            carteRegions.fitBounds(e.target.getBounds());
          }
        });
      }
    }).addTo(carteRegions);
  });

// =========================================
// 3. GESTION DES ONGLETS (BASCULE ENTRE LES 2 CARTES)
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
  // Indispensable : recalibre la carte lorsqu'elle passe de masquée à visible
  carteRegions.invalidateSize();
});

window.addEventListener('load', () => {
  carteFrance.invalidateSize();
});
