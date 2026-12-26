// =========================================
// 1. CARTE 1 : FRANCE À POINTS (VUE GLOBALE)
// =========================================
const carteFrance = L.map('carte-france').setView([46.603354, 1.888334], 5);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap'
}).addTo(carteFrance);

// =========================================
// 2. BASE DE DONNÉES (VILLES & LIEUX)
// =========================================
// type: "ville" (épingle rouge) | "lieu" (épingle bleue)
// zoom: niveau de zoom par défaut pour une ville (ex. 13 ou 14)
// si villeParente est vide (""), le lieu est hors-ville (visible dès le niveau département)
// si villeParente contient le nom d'une ville, le lieu apparaît au clic sur cette ville
const donneesCapFrance = [
  // ===================================================
  // --- PAS-DE-CALAIS (62) : VILLES ---
  // ===================================================
  {
    type: "ville",
    nom: "Calais",
    departement: "62",
    zoom: 13,
    description: "Ville portuaire du Nord de la France, célèbre pour son château et sa plage.",
    lat: 50.9513,
    lng: 1.8587
  },
  {
    type: "ville",
    nom: "Boulogne-sur-Mer",
    departement: "62",
    zoom: 13,
    description: "Ville côtière avec un riche patrimoine historique et un grand port de pêche.",
    lat: 50.7264,
    lng: 1.6147
  },
  {
    type: "ville",
    nom: "Arras",
    departement: "62",
    zoom: 14,
    description: "Préfecture du Pas-de-Calais, célèbre pour ses deux places baroques flamandes, son beffroi et sa citadelle Vauban.",
    lat: 50.2910,
    lng: 2.7775
  },
  {
    type: "ville",
    nom: "Lens",
    departement: "62",
    zoom: 14,
    description: "Cœur du bassin minier classé à l'UNESCO, connue pour le Louvre-Lens et son patrimoine historique.",
    lat: 50.4289,
    lng: 2.8318
  },
  {
    type: "ville",
    nom: "Saint-Omer",
    departement: "62",
    zoom: 14,
    description: "Ville d'art et d'histoire bordée par le marais audomarois et dotée d'une remarquable cathédrale gothique.",
    lat: 50.7488,
    lng: 2.2522
  },
  {
    type: "ville",
    nom: "Béthune",
    departement: "62",
    zoom: 14,
    description: "Cité historique de l'Artois célèbre pour sa Grand-Place Art déco et son beffroi classé à l'UNESCO.",
    lat: 50.5310,
    lng: 2.6391
  },
  {
    type: "ville",
    nom: "Wimereux",
    departement: "62",
    zoom: 14,
    description: "Station balnéaire réputée pour ses villas Belle Époque colorées et sa digue.",
    lat: 50.7686,
    lng: 1.6089
  },
  {
    type: "ville",
    nom: "Ambleteuse",
    departement: "62",
    zoom: 14,
    description: "Village côtier de la Côte d'Opale connu pour sa plage, sa rivière la Slack et le Fort Mahon.",
    lat: 50.8104,
    lng: 1.6088
  },
  {
    type: "ville",
    nom: "Wissant",
    departement: "62",
    zoom: 14,
    description: "Station balnéaire de la baie des Deux Caps, prisée pour sa grande plage et ses balades côtières.",
    lat: 50.8856,
    lng: 1.6631
  },
  {
    type: "ville",
    nom: "Le Touquet-Paris-Plage",
    departement: "62",
    zoom: 14,
    description: "Station balnéaire élégante entre forêt de pins, dunes et grande plage de la Côte d'Opale.",
    lat: 50.5215,
    lng: 1.5856
  },
  {
    type: "ville",
    nom: "Montreuil-sur-Mer",
    departement: "62",
    zoom: 14,
    description: "Ancienne cité fortifiée perchée sur un éperon, entourée de remparts et de ruelles pavées.",
    lat: 50.4642,
    lng: 1.7634
  },
  {
    type: "ville",
    nom: "Berck-sur-Mer",
    departement: "62",
    zoom: 14,
    description: "Station balnéaire réputée pour son immense plage, ses cerfs-volants et la colonie de phoques de la baie d'Authie.",
    lat: 50.4084,
    lng: 1.5646
  },
  {
    type: "ville",
    nom: "Hardelot-Plage",
    departement: "62",
    zoom: 14,
    description: "Station familiale nichée entre forêt domaniale, dunes et un château néo-Tudor.",
    lat: 50.6317,
    lng: 1.5775
  },
  {
    type: "ville",
    nom: "Audresselles",
    departement: "62",
    zoom: 14,
    description: "Authentique village de pêcheurs aux maisons blanches à soubassement coloré sur la Côte d'Opale.",
    lat: 50.8229,
    lng: 1.5944
  },
  {
    type: "ville",
    nom: "Étaples",
    departement: "62",
    zoom: 14,
    description: "Port de pêche traditionnel situé dans l'estuaire de la Canche, face au Touquet.",
    lat: 50.5179,
    lng: 1.6377
  },

  // ===================================================
  // --- PAS-DE-CALAIS (62) : LIEUX HORS-VILLE ---
  // (Visibles dès le niveau département)
  // ===================================================
  {
    type: "lieu",
    nom: "Cap Gris-Nez",
    departement: "62",
    villeParente: "",
    description: "Point le plus proche des côtes anglaises, au cœur du Grand Site des Deux-Caps.",
    lat: 50.8699,
    lng: 1.5841
  },
  {
    type: "lieu",
    nom: "Cap Blanc-Nez",
    departement: "62",
    villeParente: "",
    description: "Impressionnantes falaises de craie offrant un panorama sur la Manche.",
    lat: 50.9255,
    lng: 1.7105
  },
  {
    type: "lieu",
    nom: "Mémorial National du Canada à Vimy",
    departement: "62",
    villeParente: "",
    description: "Monument emblématique et parc historique de la Première Guerre mondiale.",
    lat: 50.3794,
    lng: 2.7736
  },
  {
    type: "lieu",
    nom: "Terrils de Loos-en-Gohelle",
    departement: "62",
    villeParente: "",
    description: "Les plus hauts terrils d'Europe, symboles du bassin minier classé à l'UNESCO.",
    lat: 50.4494,
    lng: 2.7756
  },
  {
    type: "lieu",
    nom: "Marais audomarois",
    departement: "62",
    villeParente: "",
    description: "Dernier marais cultivé de France, idéal pour les balades en barque.",
    lat: 50.7647,
    lng: 2.2839
  },
  {
    type: "lieu",
    nom: "La Coupole d'Helfaut",
    departement: "62",
    villeParente: "",
    description: "Ancien bunker souterrain de la Seconde Guerre mondiale transformé en musée et planétarium.",
    lat: 50.7064,
    lng: 2.2439
  },
  {
    type: "lieu",
    nom: "Château d'Hardelot",
    departement: "62",
    villeParente: "",
    description: "Château de style néo-Tudor entouré de jardins et d'une réserve naturelle (Centre culturel de l'Entente cordiale).",
    lat: 50.6407,
    lng: 1.6083
  },
  {
    type: "lieu",
    nom: "Cimetière militaire d'Étaples",
    departement: "62",
    villeParente: "",
    description: "Plus grand cimetière du Commonwealth en France, conçu par l'architecte Sir Edwin Lutyens.",
    lat: 50.5338,
    lng: 1.6226
  },
  {
    type: "lieu",
    nom: "Abbaye de Valloires (à proximité)",
    departement: "62",
    villeParente: "",
    description: "Site cistercien remarquable et ses jardins botaniques aux portes de la vallée de l'Authie.",
    lat: 50.3446,
    lng: 1.8194
  },
  {
    type: "lieu",
    nom: "Nécropole nationale de Notre-Dame-de-Lorette",
    departement: "62",
    villeParente: "",
    description: "Haut lieu de mémoire de la Grande Guerre abritant l'Anneau de la Mémoire.",
    lat: 50.4017,
    lng: 2.7192
  },
  {
    type: "lieu",
    nom: "Parc d'Olhain",
    departement: "62",
    villeParente: "",
    description: "Grand parc forestier départemental dédié aux loisirs de plein air et à la randonnée.",
    lat: 50.4488,
    lng: 2.5836
  },
  {
    type: "lieu",
    nom: "Forteresse de Mimoyecques",
    departement: "62",
    villeParente: "",
    description: "Site historique souterrain de la Seconde Guerre mondiale niché dans une colline calcaire près de Marquise.",
    lat: 50.8542,
    lng: 1.7603
  },
  {
    type: "lieu",
    nom: "Pointe aux Oies",
    departement: "62",
    villeParente: "",
    description: "Site naturel dunaire protégé offrant une vue dégagée entre Wimereux et Ambleteuse.",
    lat: 50.7852,
    lng: 1.6022
  },
  {
    type: "lieu",
    nom: "Réserve naturelle nationale de la Baie de Canche",
    departement: "62",
    villeParente: "",
    description: "Écosystème dunaire et estuarien abritant une faune et une flore exceptionnelles.",
    lat: 50.5413,
    lng: 1.5924
  },
  {
    type: "lieu",
    nom: "Cité des Électriciens (Bruay-la-Buissière)",
    departement: "62",
    villeParente: "",
    description: "Plus ancien coron du bassin minier, réhabilité en centre d'interprétation du paysage et de l'habitat.",
    lat: 50.4836,
    lng: 2.5594
  },

  // ===================================================
  // --- PAS-DE-CALAIS (62) : LIEUX RATTACHÉS AUX VILLES ---
  // ===================================================

  // --- CALAIS ---
  {
    type: "lieu",
    nom: "Les Bourgeois de Calais & Hôtel de Ville",
    departement: "62",
    villeParente: "Calais",
    description: "Célèbre sculpture d'Auguste Rodin face au beffroi flamand inscrit à l'UNESCO.",
    lat: 50.9531,
    lng: 1.8535
  },
  {
    type: "lieu",
    nom: "Le Dragon de Calais",
    departement: "62",
    villeParente: "Calais",
    description: "Machine monumentale en acier et bois sur le front de mer.",
    lat: 50.9647,
    lng: 1.8557
  },
  {
    type: "lieu",
    nom: "Phare de Calais",
    departement: "62",
    villeParente: "Calais",
    description: "Phare du XIXe siècle offrant une vue à 360° sur la ville et la Manche.",
    lat: 50.9614,
    lng: 1.8539
  },
  {
    type: "lieu",
    nom: "Cité de la Dentelle et de la Mode",
    departement: "62",
    villeParente: "Calais",
    description: "Ancienne usine du XIXe siècle consacrée à l'histoire et au savoir-faire de la dentelle mécanique.",
    lat: 50.9462,
    lng: 1.8596
  },
  {
    type: "lieu",
    nom: "Plage de Calais",
    departement: "62",
    villeParente: "Calais",
    description: "Vaste front de mer aménagé bordé de chalets en bois colorés.",
    lat: 50.9648,
    lng: 1.8415
  },

  // --- BOULOGNE-SUR-MER ---
  {
    type: "lieu",
    nom: "Nausicaá — Centre National de la Mer",
    departement: "62",
    villeParente: "Boulogne-sur-Mer",
    description: "L'un des plus grands aquariums d'Europe dédié à l'univers marin.",
    lat: 50.7305,
    lng: 1.5944
  },
  {
    type: "lieu",
    nom: "Remparts et Basilique Notre-Dame",
    departement: "62",
    villeParente: "Boulogne-sur-Mer",
    description: "Vieille ville fortifiée entourée de remparts médiévaux et dominée par son dôme.",
    lat: 50.7263,
    lng: 1.6152
  },
  {
    type: "lieu",
    nom: "Château-Musée de Boulogne-sur-Mer",
    departement: "62",
    villeParente: "Boulogne-sur-Mer",
    description: "Château fort du XIIIe siècle entouré de douves abritant des collections antiques et ethnographiques.",
    lat: 50.7252,
    lng: 1.6177
  },
  {
    type: "lieu",
    nom: "Beffroi de Boulogne-sur-Mer",
    departement: "62",
    villeParente: "Boulogne-sur-Mer",
    description: "Plus ancien monument de la ville, ancien donjon médiéval inscrit au patrimoine de l'UNESCO.",
    lat: 50.7250,
    lng: 1.6130
  },

  // --- ARRAS ---
  {
    type: "lieu",
    nom: "Grand-Place & Place des Héros",
    departement: "62",
    villeParente: "Arras",
    description: "Ensemble architectural unique de 155 façades à pignons en pas de moineau.",
    lat: 50.2913,
    lng: 2.7798
  },
  {
    type: "lieu",
    nom: "Beffroi d'Arras & Hôtel de Ville",
    departement: "62",
    villeParente: "Arras",
    description: "Tour gothique de 75 mètres inscrite au patrimoine mondial de l'UNESCO.",
    lat: 50.2912,
    lng: 2.7773
  },
  {
    type: "lieu",
    nom: "Carrière Wellington",
    departement: "62",
    villeParente: "Arras",
    description: "Réseau souterrain creusé par les tunneliers néo-zélandais durant la bataille d'Arras.",
    lat: 50.2804,
    lng: 2.7852
  },
  {
    type: "lieu",
    nom: "Citadelle d'Arras (Vauban)",
    departement: "62",
    villeParente: "Arras",
    description: "Ouvrage militaire surnommé la « Belle Inutile », classé au patrimoine mondial de l'UNESCO.",
    lat: 50.2836,
    lng: 2.7604
  },
  {
    type: "lieu",
    nom: "Musée des Beaux-Arts (Abbaye Saint-Vaast)",
    departement: "62",
    villeParente: "Arras",
    description: "Ancienne abbaye monumentale abritant peintures, sculptures et objets d'art.",
    lat: 50.2923,
    lng: 2.7731
  },

  // --- LENS ---
  {
    type: "lieu",
    nom: "Musée du Louvre-Lens",
    departement: "62",
    villeParente: "Lens",
    description: "Antenne du Louvre construite en verre et aluminium sur un ancien site minier.",
    lat: 50.4307,
    lng: 2.8049
  },
  {
    type: "lieu",
    nom: "Stade Bollaert-Delelis",
    departement: "62",
    villeParente: "Lens",
    description: "Enceinte sportive mythique du football français, située en plein cœur de la ville.",
    lat: 50.4329,
    lng: 2.8150
  },
  {
    type: "lieu",
    nom: "Gare de Lens",
    departement: "62",
    villeParente: "Lens",
    description: "Chef-d'œuvre Art déco en forme de locomotive avec des mosaïques de style cubiste.",
    lat: 50.4270,
    lng: 2.8286
  },

  // --- SAINT-OMER ---
  {
    type: "lieu",
    nom: "Cathédrale Notre-Dame de Saint-Omer",
    departement: "62",
    villeParente: "Saint-Omer",
    description: "Édifice gothique majeur connu pour son horloge astronomique et son buffet d'orgue.",
    lat: 50.7495,
    lng: 2.2533
  },
  {
    type: "lieu",
    nom: "Ruines de l'Abbaye Saint-Bertin",
    departement: "62",
    villeParente: "Saint-Omer",
    description: "Vestiges gothiques monumentaux d'une ancienne abbaye bénédictine très influente.",
    lat: 50.7512,
    lng: 2.2647
  },
  {
    type: "lieu",
    nom: "Musée de l'Hôtel Sandelin",
    departement: "62",
    villeParente: "Saint-Omer",
    description: "Hôtel particulier du XVIIIe siècle exposant faïences, peintures et art flamand.",
    lat: 50.7498,
    lng: 2.2557
  },
  {
    type: "lieu",
    nom: "Jardin Public de Saint-Omer",
    departement: "62",
    villeParente: "Saint-Omer",
    description: "Grand parc à l'anglaise aménagé sur les anciens remparts Vauban de la ville.",
    lat: 50.7453,
    lng: 2.2512
  },

  // --- BÉTHUNE ---
  {
    type: "lieu",
    nom: "Beffroi de Béthune",
    departement: "62",
    villeParente: "Béthune",
    description: "Tour médiévale de grès du XIVe siècle trônant au centre de la Grand-Place.",
    lat: 50.5313,
    lng: 2.6392
  },
  {
    type: "lieu",
    nom: "Grand-Place Art déco",
    departement: "62",
    villeParente: "Béthune",
    description: "Façades reconstruites après 1918 mêlant styles néo-flamand et Art déco.",
    lat: 50.5307,
    lng: 2.6394
  },

  // --- WIMEREUX ---
  {
    type: "lieu",
    nom: "Digue promenade & Villas Belle Époque",
    departement: "62",
    villeParente: "Wimereux",
    description: "Front de mer piéton bordé de maisons anglo-normandes colorées.",
    lat: 50.7689,
    lng: 1.6038
  },

  // --- AMBLETEUSE ---
  {
    type: "lieu",
    nom: "Fort Mahon",
    departement: "62",
    villeParente: "Ambleteuse",
    description: "Fort maritime construit par Vauban, entouré par la mer à marée haute.",
    lat: 50.8065,
    lng: 1.6001
  },

  // --- WISSANT ---
  {
    type: "lieu",
    nom: "Baie de Wissant",
    departement: "62",
    villeParente: "Wissant",
    description: "Vaste plage de sable fin nichée entre le Cap Blanc-Nez et le Cap Gris-Nez.",
    lat: 50.8888,
    lng: 1.6625
  },

  // --- LE TOUQUET-PARIS-PLAGE ---
  {
    type: "lieu",
    nom: "Phare de la Canche",
    departement: "62",
    villeParente: "Le Touquet-Paris-Plage",
    description: "Phare en briques octogonal offrant une vue panoramique sur la baie de Canche et la forêt.",
    lat: 50.5236,
    lng: 1.5924
  },
  {
    type: "lieu",
    nom: "Marché couvert du Touquet",
    departement: "62",
    villeParente: "Le Touquet-Paris-Plage",
    description: "Architecture néo-régionaliste en forme de demi-lune emblématique de la station.",
    lat: 50.5204,
    lng: 1.5844
  },
  {
    type: "lieu",
    nom: "Hôtel de Ville du Touquet",
    departement: "62",
    villeParente: "Le Touquet-Paris-Plage",
    description: "Édifice de style anglo-normand surmonté d'un beffroi inspiré de la Renaissance.",
    lat: 50.5208,
    lng: 1.5898
  },
  {
    type: "lieu",
    nom: "Parc Nature de la Baie de Canche",
    departement: "62",
    villeParente: "Le Touquet-Paris-Plage",
    description: "Sentiers aménagés dans les dunes boisées et belvédères sur l'estuaire.",
    lat: 50.5349,
    lng: 1.5931
  },

  // --- MONTREUIL-SUR-MER ---
  {
    type: "lieu",
    nom: "Remparts & Chemin de ronde",
    departement: "62",
    villeParente: "Montreuil-sur-Mer",
    description: "Promenade de 3 km sur les fortifications offrant une vue superbe sur la vallée de la Canche.",
    lat: 50.4660,
    lng: 1.7604
  },
  {
    type: "lieu",
    nom: "Citadelle de Montreuil-sur-Mer",
    departement: "62",
    villeParente: "Montreuil-sur-Mer",
    description: "Ancienne forteresse royale remaniée par Vauban avec de vastes casemates.",
    lat: 50.4673,
    lng: 1.7580
  },

  // --- BERCK-SUR-MER ---
  {
    type: "lieu",
    nom: "Baie d'Authie & Phoques",
    departement: "62",
    villeParente: "Berck-sur-Mer",
    description: "Point d'observation naturel où les phoques viennent se reposer à marée basse.",
    lat: 50.3910,
    lng: 1.5649
  },
  {
    type: "lieu",
    nom: "Phare de Berck",
    departement: "62",
    villeParente: "Berck-sur-Mer",
    description: "Phare côtier rayé blanc et rouge marquant l'entrée de l'estuaire de l'Authie.",
    lat: 50.3988,
    lng: 1.5594
  },

  // --- HARDELOT-PLAGE ---
  {
    type: "lieu",
    nom: "Plage & Digue d'Hardelot",
    departement: "62",
    villeParente: "Hardelot-Plage",
    description: "Grande étendue de sable fin prisée pour le char à voile et les couchers de soleil.",
    lat: 50.6319,
    lng: 1.5698
  },

  // --- AUDRESSELLES ---
  {
    type: "lieu",
    nom: "Plage & Flobarts d'Audresselles",
    departement: "62",
    villeParente: "Audresselles",
    description: "Plage rocheuse et sableuse où stationnent les barques traditionnelles de pêche.",
    lat: 50.8225,
    lng: 1.5913
  },

  // --- ÉTAPLES ---
  {
    type: "lieu",
    nom: "Maréis — Centre de découverte de la pêche",
    departement: "62",
    villeParente: "Étaples",
    description: "Musée interactif installé dans une ancienne corderie sur le quotidien des marins-pêcheurs.",
    lat: 50.5174,
    lng: 1.6355
  },

  // ===================================================
  // --- NORD (59) : VILLES ---
  // ===================================================
  {
    type: "ville",
    nom: "Lille",
    departement: "59",
    zoom: 13,
    description: "Capitale des Hauts-de-France, réputée pour le Vieux-Lille, la Grand-Place, ses musées et sa convivialité.",
    lat: 50.6292,
    lng: 3.0573
  },
  {
    type: "ville",
    nom: "Dunkerque",
    departement: "59",
    zoom: 13,
    description: "Grand port maritime de la mer du Nord, connu pour ses longues plages, son histoire et son carnaval.",
    lat: 51.0344,
    lng: 2.3768
  },
  {
    type: "ville",
    nom: "Valenciennes",
    departement: "59",
    zoom: 14,
    description: "Ville d'art et d'histoire du Hainaut, marquée par son patrimoine industriel, musical et architectural.",
    lat: 50.3579,
    lng: 3.5234
  },
  {
    type: "ville",
    nom: "Douai",
    departement: "59",
    zoom: 14,
    description: "Cité flamande connue pour son beffroi classé à l'UNESCO, ses géants Gayant et les bords de la Scarpe.",
    lat: 50.3679,
    lng: 3.0804
  },
  {
    type: "ville",
    nom: "Cambrai",
    departement: "59",
    zoom: 14,
    description: "Ville historique du Cambrésis, célèbre pour ses bêtises, sa cathédrale et ses remparts.",
    lat: 50.1766,
    lng: 3.2355
  },
  {
    type: "ville",
    nom: "Maubeuge",
    departement: "59",
    zoom: 14,
    description: "Ville fortifiée sur la Sambre, entourée de remparts Vauban et porte de l'Avesnois.",
    lat: 50.2780,
    lng: 3.9736
  },
  {
    type: "ville",
    nom: "Gravelines",
    departement: "59",
    zoom: 14,
    description: "Cité fortifiée en étoile sur le littoral, dotée de remparts Vauban, d'un phare et d'une plage.",
    lat: 50.9866,
    lng: 2.1277
  },
  {
    type: "ville",
    nom: "Bergues",
    departement: "59",
    zoom: 14,
    description: "Petite cité fortifiée de Flandre aux remparts préservés, son beffroi et ses canaux.",
    lat: 50.9689,
    lng: 2.4342
  },
  {
    type: "ville",
    nom: "Cassel",
    departement: "59",
    zoom: 14,
    description: "Village perché sur le mont Cassel offrant de larges panoramas sur la plaine de Flandre.",
    lat: 50.8002,
    lng: 2.4876
  },
  {
    type: "ville",
    nom: "Saint-Amand-les-Eaux",
    departement: "59",
    zoom: 14,
    description: "Ville thermale entourée de la forêt domaniale et connue pour sa tour abbatiale et son thermal.",
    lat: 50.4487,
    lng: 3.4267
  },

  // ===================================================
  // --- NORD (59) : LIEUX HORS-VILLE ---
  // (Visibles dès le niveau département)
  // ===================================================
  {
    type: "lieu",
    nom: "Centre Historique Minier de Lewarde",
    departement: "59",
    villeParente: "",
    description: "Plus grand musée de la mine en France, installé sur d'anciennes fosses minières classées à l'UNESCO.",
    lat: 50.3292,
    lng: 3.1686
  },
  {
    type: "lieu",
    nom: "Forêt domaniale de Raismes-Saint-Amand-Wallers",
    departement: "59",
    villeParente: "",
    description: "Vaste massif forestier du Parc naturel régional Scarpe-Escaut, idéal pour la marche et le vélo.",
    lat: 50.4536,
    lng: 3.5161
  },
  {
    type: "lieu",
    nom: "Champ de bataille de Wattignies",
    departement: "59",
    villeParente: "",
    description: "Site historique de l'Avesnois lié à la bataille révolutionnaire de 1793.",
    lat: 50.1972,
    lng: 3.8764
  },
  {
    type: "lieu",
    nom: "Dunes de Flandre (Bray-Dunes / Zuydcoote)",
    departement: "59",
    villeParente: "",
    description: "Littoral dunaire sauvage et préservé à l'extrémité nord-est de la côte.",
    lat: 51.0744,
    lng: 2.5214
  },
  {
    type: "lieu",
    nom: "Moulin de la Roome (Hondschoote)",
    departement: "59",
    villeParente: "",
    description: "Ancien moulin à vent en bois de Flandre, témoin du patrimoine rural flamand.",
    lat: 50.9781,
    lng: 2.5844
  },
  {
    type: "lieu",
    nom: "Abbaye de Vaucelles (Les Rues-des-Vignes)",
    departement: "59",
    villeParente: "",
    description: "Ancienne abbaye cistercienne aux vastes jardins et bâtiments historiques dans le Cambrésis.",
    lat: 50.1058,
    lng: 3.2256
  },

  // ===================================================
  // --- NORD (59) : LIEUX RATTACHÉS AUX VILLES ---
  // ===================================================

  // --- LILLE ---
  {
    type: "lieu",
    nom: "Grand-Place (Place du Général-de-Gaulle) & Vieille Bourse",
    departement: "59",
    villeParente: "Lille",
    description: "Cœur vivant de Lille bordé par la Vieille Bourse flamande du XVIIe siècle et sa cour aux bouquinistes.",
    lat: 50.6372,
    lng: 3.0635
  },
  {
    type: "lieu",
    nom: "Palais des Beaux-Arts de Lille",
    departement: "59",
    villeParente: "Lille",
    description: "L'un des plus grands musées de beaux-arts de France, riche en peintures européennes et plans-reliefs.",
    lat: 50.6317,
    lng: 3.0628
  },
  {
    type: "lieu",
    nom: "Citadelle de Lille & Bois de Boulogne",
    departement: "59",
    villeParente: "Lille",
    description: "Ouvrage fortifié de Vauban surnommé la « Reine des Citadelles », entouré d'un grand parc urbain.",
    lat: 50.6442,
    lng: 3.0447
  },
  {
    type: "lieu",
    nom: "Cathédrale Notre-Dame-de-la-Treille",
    departement: "59",
    villeParente: "Lille",
    description: "Cathédrale au style mêlant néo-gothique et façade contemporaine en marbre et acier translucide.",
    lat: 50.6403,
    lng: 3.0631
  },
  {
    type: "lieu",
    nom: "Hospice Comtesse",
    departement: "59",
    villeParente: "Lille",
    description: "Ancien hôpital fondé au XIIIe siècle au cœur du Vieux-Lille, devenu musée d'art et d'histoire locale.",
    lat: 50.6414,
    lng: 3.0642
  },

  // --- DUNKERQUE ---
  {
    type: "lieu",
    nom: "Beffroi de Saint-Éloi & Église Saint-Éloi",
    departement: "59",
    villeParente: "Dunkerque",
    description: "Beffroi emblématique inscrit à l'UNESCO offrant un large point de vue sur la ville et le port.",
    lat: 51.0358,
    lng: 2.3772
  },
  {
    type: "lieu",
    nom: "FRAC Grand Large — Hauts-de-France",
    departement: "59",
    villeParente: "Dunkerque",
    description: "Fonds régional d'art contemporain à l'architecture remarquable face à la mer.",
    lat: 51.0461,
    lng: 2.3694
  },
  {
    type: "lieu",
    nom: "Plage de Malo-les-Bains & Digue",
    departement: "59",
    villeParente: "Dunkerque",
    description: "Grande plage de sable fin bordée de villas balnéaires et d'une promenade maritime animée.",
    lat: 51.0489,
    lng: 2.3842
  },
  {
    type: "lieu",
    nom: "Musée Portuaire de Dunkerque",
    departement: "59",
    villeParente: "Dunkerque",
    description: "Espace dédié à l'histoire maritime et portuaire, complété par des navires à quai comme le trois-mâts Duchesse Anne.",
    lat: 51.0361,
    lng: 2.3725
  },

  // --- VALENCIENNES ---
  {
    type: "lieu",
    nom: "Musée des Beaux-Arts de Valenciennes",
    departement: "59",
    villeParente: "Valenciennes",
    description: "Riche collection d'œuvres flamandes, françaises et d'art moderne, liée notamment à Antoine Watteau.",
    lat: 50.3608,
    lng: 3.5194
  },
  {
    type: "lieu",
    nom: "Place d'Armes & Tour de la Dodenne",
    departement: "59",
    villeParente: "Valenciennes",
    description: "Place centrale animée de la ville et vestige médiéval de l'ancienne enceinte.",
    lat: 50.3575,
    lng: 3.5236
  },
  {
    type: "lieu",
    nom: "Parc de la Rhônelle",
    departement: "59",
    villeParente: "Valenciennes",
    description: "Espace vert urbain aménagé le long des cours d'eau pour la promenade et la détente.",
    lat: 50.3522,
    lng: 3.5289
  },

  // --- DOUAI ---
  {
    type: "lieu",
    nom: "Beffroi de Douai",
    departement: "59",
    villeParente: "Douai",
    description: "Monument gothique emblématique de la ville, classé au patrimoine mondial de l'UNESCO.",
    lat: 50.3675,
    lng: 3.0806
  },
  {
    type: "lieu",
    nom: "Musée de la Chartreuse",
    departement: "59",
    villeParente: "Douai",
    description: "Musée d'art et d'archéologie installé dans un ancien couvent des chartreux.",
    lat: 50.3653,
    lng: 3.0886
  },
  {
    type: "lieu",
    nom: "Bords de la Scarpe",
    departement: "59",
    villeParente: "Douai",
    description: "Promenades fluviales paisibles traversant la ville et ses abords.",
    lat: 50.3711,
    lng: 3.0764
  },

  // --- CAMBRAI ---
  {
    type: "lieu",
    nom: "Cathédrale Notre-Dame de Grâce de Cambrai",
    departement: "59",
    villeParente: "Cambrai",
    description: "Édifice remarquable abritant un tableau vénéré de la Vierge et un riche mobilier religieux.",
    lat: 50.1753,
    lng: 3.2378
  },
  {
    type: "lieu",
    nom: "Beffroi de Cambrai & Grand-Place",
    departement: "59",
    villeParente: "Cambrai",
    description: "Tour médiévale inscrite à l'UNESCO dominant le centre historique de Cambrai.",
    lat: 50.1764,
    lng: 3.2356
  },

  // --- MAUBEUGE ---
  {
    type: "lieu",
    nom: "Remparts Vauban de Maubeuge",
    departement: "59",
    villeParente: "Maubeuge",
    description: "Fortifications en briques et pierre le long de la Sambre offrant de belles balades.",
    lat: 50.2792,
    lng: 3.9722
  },
  {
    type: "lieu",
    nom: "Zoo de Maubeuge",
    departement: "59",
    villeParente: "Maubeuge",
    description: "Parc zoologique installé dans les douves et remparts de la ville fortifiée.",
    lat: 50.2814,
    lng: 3.9681
  },

  // --- GRAVELINES ---
  {
    type: "lieu",
    nom: "Remparts et Bastions de Gravelines",
    departement: "59",
    villeParente: "Gravelines",
    description: "Enceinte fortifiée en étoile entourée d'eau, idéale pour une promenade sur les remparts.",
    lat: 50.9869,
    lng: 2.1269
  },
  {
    type: "lieu",
    nom: "Phare de Gravelines & Petit-Fort-Philippe",
    departement: "59",
    villeParente: "Gravelines",
    description: "Front de mer, plage et ancien phare à l'embouchure de l'Aa.",
    lat: 50.9994,
    lng: 2.1047
  },

  // --- BERGUES ---
  {
    type: "lieu",
    nom: "Beffroi de Bergues",
    departement: "59",
    villeParente: "Bergues",
    description: "Beffroi flamand célèbre pour son carillon et sa place centrale.",
    lat: 50.9686,
    lng: 2.4336
  },
  {
    type: "lieu",
    nom: "Remparts & Porte de Hondschoote",
    departement: "59",
    villeParente: "Bergues",
    description: "Ceinture fortifiée bordée de douves offrant un tour complet de la cité.",
    lat: 50.9700,
    lng: 2.4375
  },

  // --- CASSEL ---
  {
    type: "lieu",
    nom: "Moulin de l'Étendard & Panorama du Mont Cassel",
    departement: "59",
    villeParente: "Cassel",
    description: "Sommet du mont Cassel offrant une vue dégagée sur les Flandres et un moulin traditionnel.",
    lat: 50.8014,
    lng: 2.4864
  },
  {
    type: "lieu",
    nom: "Musée de Flandre",
    departement: "59",
    villeParente: "Cassel",
    description: "Musée consacré à l'art, aux traditions et à l'histoire de la Flandre dans un hôtel particulier.",
    lat: 50.8003,
    lng: 2.4878
  },

  // --- SAINT-AMAND-LES-EAUX ---
  {
    type: "lieu",
    nom: "Tour Abbatiale de Saint-Amand-les-Eaux",
    departement: "59",
    villeParente: "Saint-Amand-les-Eaux",
    description: "Ancien clocher baroque de l'abbaye bénédictine, symbole de la ville.",
    lat: 50.4494,
    lng: 3.4256
  },
  {
    type: "lieu",
    nom: "Thermes de Saint-Amand-les-Eaux",
    departement: "59",
    villeParente: "Saint-Amand-les-Eaux",
    description: "Établissement thermal et de remise en forme entouré de verdure.",
    lat: 50.4539,
    lng: 3.4436
  },

  // --- RHÔNE (69) ---
  {
    type: "ville",
    nom: "Lyon",
    departement: "69",
    zoom: 13,
    description: "Capitale des Gaules, célèbre pour sa gastronomie et ses traboules.",
    lat: 45.7640,
    lng: 4.8357
  },
  {
    type: "lieu",
    nom: "Basilique Notre-Dame de Fourvière",
    departement: "69",
    villeParente: "Lyon",
    description: "Vue panoramique imprenable sur toute la ville.",
    lat: 45.7623,
    lng: 4.8226
  },
  {
    type: "lieu",
    nom: "Parc de la Tête d'Or",
    departement: "69",
    villeParente: "Lyon",
    description: "Immense parc urbain avec lac, roseraie et jardin botanique.",
    lat: 45.7772,
    lng: 4.8551
  },
  {
    type: "lieu",
    nom: "Mont Brouilly (Beaujolais)",
    departement: "69",
    villeParente: "", // Hors ville -> visible dès le niveau département !
    description: "Colline emblématique des vignes du Beaujolais avec vue à 360°.",
    lat: 46.1783,
    lng: 4.6514
  },

  // --- GIRONDE (33) ---
  {
    type: "ville",
    nom: "Bordeaux",
    departement: "33",
    zoom: 13,
    description: "Port de la Lune classé à l'UNESCO et capitale mondiale du vin.",
    lat: 44.8378,
    lng: -0.5792
  },
  {
    type: "lieu",
    nom: "Place de la Bourse & Miroir d'Eau",
    departement: "33",
    villeParente: "Bordeaux",
    description: "Le plus grand miroir d'eau du monde face aux façades XVIIIe.",
    lat: 44.8416,
    lng: -0.5698
  },
  {
    type: "lieu",
    nom: "La Dune du Pilat",
    departement: "33",
    villeParente: "", // Hors ville -> visible dès le niveau département !
    description: "La plus haute dune d'Europe entre océan et forêt des Landes.",
    lat: 44.5897,
    lng: -1.2133
  },

  // --- ILLE-ET-VILAINE (35) ---
  {
    type: "ville",
    nom: "Saint-Malo",
    departement: "35",
    zoom: 13,
    description: "Cité corsaire fortifiée face aux plus grandes marées d'Europe.",
    lat: 48.6493,
    lng: -2.0257
  },
  {
    type: "lieu",
    nom: "Les Remparts Intra-Muros",
    departement: "35",
    villeParente: "Saint-Malo",
    description: "Tour complet des murailles avec vue sur les forts et plages.",
    lat: 48.6478,
    lng: -2.0275
  }
];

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

// Afficher tous les lieux bleus sur la Carte 1 (France globale) avec l'épingle bleue
donneesCapFrance
  .filter(item => item.type === "lieu")
  .forEach(lieu => {
    L.marker([lieu.lat, lieu.lng], { icon: iconeLieuBleu })
      .addTo(carteFrance)
      .bindPopup(`<strong>${lieu.nom}</strong><br>${lieu.description}`);
  });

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

// Chargement initial des GeoJSON
Promise.all([
  fetch('https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/regions-version-simplifiee.geojson').then(r => {
    if (!r.ok) throw new Error(`Erreur chargement régions : ${r.status}`);
    return r.json();
  }),
  fetch('https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson').then(r => {
    if (!r.ok) throw new Error(`Erreur chargement départements : ${r.status}`);
    return r.json();
  })
])
  .then(([donneesRegions, donneesDeps]) => {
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
  })
  .catch(erreur => {
    console.error('Impossible de charger les données GeoJSON :', erreur);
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