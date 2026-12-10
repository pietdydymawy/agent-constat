// Données Ipalle — calendriers 2026 et 2027 de la Ville de Tournai (relevés sur les calendriers officiels ipalle.be)
// Zones 1 à 10 : rues par commune (liste 2026 ; 2027 vérifiée pour les zones 1 à 4) + dates PMC / cartons par année ("jj/mm").
const IPALLE = {
 "1": {
  "nom": "Zone 1",
  "c": "#D4AC0D",
  "rues": [
   "Chemin 34",
   "Chaussée d'Audenarde",
   "Rue Guillaume Charlier",
   "Carrière du Crampon",
   "Rue du Crampon",
   "Avenue Elisabeth",
   "Chemin de l'Etat",
   "Rue Hautem",
   "Rue de la Marnière",
   "Rue Montifaut",
   "Rue des Trois Coins",
   "Rue de l'Union",
   "Rue du Viaduc",
   "Rue Abbé Dropsy",
   "Rue Albert",
   "Avenue des Alliés",
   "Avenue d'Audenarde",
   "Chemin des Bannis",
   "Rue du Beau Site",
   "Rue Botte d'Asperges",
   "Rue des Bouvreuils",
   "Rivage du Bruille",
   "Rue de la Bruyère",
   "Place de la Chapelle",
   "Clos du Château Pellé",
   "Clos des Chaumières",
   "Rue du Chemin de Fer",
   "Rue de la Cheminée",
   "Rue des Combattants de Kain",
   "Rue de Constantin",
   "Rue Edmond Courault",
   "Rue Grégoire Decorte",
   "Rue Edmond Defroyennes",
   "Chaussée Delannoy",
   "Rue Albert Delcambre",
   "Place Emile Delepierre",
   "Rue des Déportés de Kain",
   "Rue de l'Ecluse",
   "Rue des Ecoles",
   "Rue de l'Eglise Notre-Dame de la Tombe",
   "Clos de l'Epinette",
   "Clos de l'Evêché",
   "Rue des Fauvettes",
   "Rue du Froment",
   "Rue Joseph Gorin",
   "Résidence du Grand Colombier",
   "Rue Gualbert",
   "Carrière Hautem",
   "Rue des Herses",
   "Place de Kain",
   "Chemin des Maures",
   "Rue des Mésanges",
   "Rue du Mont d'Or",
   "Rue Montgomery",
   "Rue du Mont-Saint-Aubert",
   "Rue du Moulin à Vapeur",
   "Rue de Mourcourt",
   "Rue d'Omerie",
   "Rue d'Ormont",
   "Rue du Pavé d'Ormont",
   "Rue Fernand Pennequin",
   "Rue Pierre",
   "Chemin des Pilotes",
   "Rue des Pinsons",
   "Rue du Pont Bolus",
   "Rue Joseph Poutrain",
   "Rue des Primeurs",
   "Rue des Radis",
   "Chaussée de Renaix",
   "Place du Renard",
   "Résidence du Renard",
   "Rue de la Résistance",
   "Val de la Résistance",
   "Rue du Rivage",
   "Chemin du Ruisseau",
   "Rue du Ruisseau",
   "Rue Sainte-Aldegonde",
   "Rue du Saulchoir",
   "Rue de la Scierie",
   "Rue du Square Pelle",
   "Rue Stade Communal",
   "Rue des Thermes",
   "Rue Alfred Thiebaut",
   "Place de la Tombe",
   "Résidence de la Touille",
   "Rue du Troisième Âge",
   "Rue de l'Union",
   "Rue Raoul Van Spitael",
   "Résidence du Vert Lion",
   "Rue Vert Lion",
   "Résidence du Vert Marais",
   "Val du Vert Marais",
   "Rue de la Victoire",
   "Rue de la Folie"
  ],
  "ruesC": [
   [
    "Tournai",
    "Chemin 34"
   ],
   [
    "Tournai",
    "Chaussée d'Audenarde"
   ],
   [
    "Tournai",
    "Rue Guillaume Charlier"
   ],
   [
    "Tournai",
    "Carrière du Crampon"
   ],
   [
    "Tournai",
    "Rue du Crampon"
   ],
   [
    "Tournai",
    "Avenue Elisabeth"
   ],
   [
    "Tournai",
    "Chemin de l'Etat"
   ],
   [
    "Tournai",
    "Rue Hautem"
   ],
   [
    "Tournai",
    "Rue de la Marnière"
   ],
   [
    "Tournai",
    "Rue Montifaut"
   ],
   [
    "Tournai",
    "Rue des Trois Coins"
   ],
   [
    "Tournai",
    "Rue de l'Union"
   ],
   [
    "Tournai",
    "Rue du Viaduc"
   ],
   [
    "Kain",
    "Rue Abbé Dropsy"
   ],
   [
    "Kain",
    "Rue Albert"
   ],
   [
    "Kain",
    "Avenue des Alliés"
   ],
   [
    "Kain",
    "Avenue d'Audenarde"
   ],
   [
    "Kain",
    "Chemin des Bannis"
   ],
   [
    "Kain",
    "Rue du Beau Site"
   ],
   [
    "Kain",
    "Rue Botte d'Asperges"
   ],
   [
    "Kain",
    "Rue des Bouvreuils"
   ],
   [
    "Kain",
    "Rivage du Bruille"
   ],
   [
    "Kain",
    "Rue de la Bruyère"
   ],
   [
    "Kain",
    "Place de la Chapelle"
   ],
   [
    "Kain",
    "Clos du Château Pellé"
   ],
   [
    "Kain",
    "Clos des Chaumières"
   ],
   [
    "Kain",
    "Rue du Chemin de Fer"
   ],
   [
    "Kain",
    "Rue de la Cheminée"
   ],
   [
    "Kain",
    "Rue des Combattants de Kain"
   ],
   [
    "Kain",
    "Rue de Constantin"
   ],
   [
    "Kain",
    "Rue Edmond Courault"
   ],
   [
    "Kain",
    "Rue Grégoire Decorte"
   ],
   [
    "Kain",
    "Rue Edmond Defroyennes"
   ],
   [
    "Kain",
    "Chaussée Delannoy"
   ],
   [
    "Kain",
    "Rue Albert Delcambre"
   ],
   [
    "Kain",
    "Place Emile Delepierre"
   ],
   [
    "Kain",
    "Rue des Déportés de Kain"
   ],
   [
    "Kain",
    "Rue de l'Ecluse"
   ],
   [
    "Kain",
    "Rue des Ecoles"
   ],
   [
    "Kain",
    "Rue de l'Eglise Notre-Dame de la Tombe"
   ],
   [
    "Kain",
    "Clos de l'Epinette"
   ],
   [
    "Kain",
    "Clos de l'Evêché"
   ],
   [
    "Kain",
    "Rue des Fauvettes"
   ],
   [
    "Kain",
    "Rue du Froment"
   ],
   [
    "Kain",
    "Rue Joseph Gorin"
   ],
   [
    "Kain",
    "Résidence du Grand Colombier"
   ],
   [
    "Kain",
    "Rue Gualbert"
   ],
   [
    "Kain",
    "Carrière Hautem"
   ],
   [
    "Kain",
    "Rue des Herses"
   ],
   [
    "Kain",
    "Place de Kain"
   ],
   [
    "Kain",
    "Chemin des Maures"
   ],
   [
    "Kain",
    "Rue des Mésanges"
   ],
   [
    "Kain",
    "Rue du Mont d'Or"
   ],
   [
    "Kain",
    "Rue Montgomery"
   ],
   [
    "Kain",
    "Rue du Mont-Saint-Aubert"
   ],
   [
    "Kain",
    "Rue du Moulin à Vapeur"
   ],
   [
    "Kain",
    "Rue de Mourcourt"
   ],
   [
    "Kain",
    "Rue d'Omerie"
   ],
   [
    "Kain",
    "Rue d'Ormont"
   ],
   [
    "Kain",
    "Rue du Pavé d'Ormont"
   ],
   [
    "Kain",
    "Rue Fernand Pennequin"
   ],
   [
    "Kain",
    "Rue Pierre"
   ],
   [
    "Kain",
    "Chemin des Pilotes"
   ],
   [
    "Kain",
    "Rue des Pinsons"
   ],
   [
    "Kain",
    "Rue du Pont Bolus"
   ],
   [
    "Kain",
    "Rue Joseph Poutrain"
   ],
   [
    "Kain",
    "Rue des Primeurs"
   ],
   [
    "Kain",
    "Rue des Radis"
   ],
   [
    "Kain",
    "Chaussée de Renaix"
   ],
   [
    "Kain",
    "Place du Renard"
   ],
   [
    "Kain",
    "Résidence du Renard"
   ],
   [
    "Kain",
    "Rue de la Résistance"
   ],
   [
    "Kain",
    "Val de la Résistance"
   ],
   [
    "Kain",
    "Rue du Rivage"
   ],
   [
    "Kain",
    "Chemin du Ruisseau"
   ],
   [
    "Kain",
    "Rue du Ruisseau"
   ],
   [
    "Kain",
    "Rue Sainte-Aldegonde"
   ],
   [
    "Kain",
    "Rue du Saulchoir"
   ],
   [
    "Kain",
    "Rue de la Scierie"
   ],
   [
    "Kain",
    "Rue du Square Pelle"
   ],
   [
    "Kain",
    "Rue Stade Communal"
   ],
   [
    "Kain",
    "Rue des Thermes"
   ],
   [
    "Kain",
    "Rue Alfred Thiebaut"
   ],
   [
    "Kain",
    "Place de la Tombe"
   ],
   [
    "Kain",
    "Résidence de la Touille"
   ],
   [
    "Kain",
    "Rue du Troisième Âge"
   ],
   [
    "Kain",
    "Rue de l'Union"
   ],
   [
    "Kain",
    "Rue Raoul Van Spitael"
   ],
   [
    "Kain",
    "Résidence du Vert Lion"
   ],
   [
    "Kain",
    "Rue Vert Lion"
   ],
   [
    "Kain",
    "Résidence du Vert Marais"
   ],
   [
    "Kain",
    "Val du Vert Marais"
   ],
   [
    "Kain",
    "Rue de la Victoire"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue de la Folie"
   ]
  ],
  "communes": [
   "Kain",
   "Mont-Saint-Aubert",
   "Tournai"
  ],
  "cal": {
   "2026": {
    "pmc": [
     "13/01",
     "27/01",
     "10/02",
     "24/02",
     "10/03",
     "24/03",
     "07/04",
     "21/04",
     "05/05",
     "19/05",
     "02/06",
     "16/06",
     "30/06",
     "14/07",
     "28/07",
     "11/08",
     "25/08",
     "08/09",
     "22/09",
     "06/10",
     "20/10",
     "03/11",
     "17/11",
     "01/12",
     "15/12",
     "29/12"
    ],
    "cart": [
     "05/01",
     "02/02",
     "02/03",
     "30/03",
     "27/04",
     "30/05",
     "22/06",
     "20/07",
     "17/08",
     "14/09",
     "12/10",
     "09/11",
     "07/12"
    ]
   },
   "2027": {
    "pmc": [
     "12/01",
     "26/01",
     "09/02",
     "23/02",
     "09/03",
     "23/03",
     "06/04",
     "20/04",
     "04/05",
     "18/05",
     "01/06",
     "15/06",
     "29/06",
     "13/07",
     "27/07",
     "10/08",
     "24/08",
     "07/09",
     "21/09",
     "05/10",
     "19/10",
     "02/11",
     "16/11",
     "30/11",
     "14/12",
     "28/12"
    ],
    "cart": [
     "04/01",
     "01/02",
     "01/03",
     "03/04",
     "26/04",
     "24/05",
     "21/06",
     "19/07",
     "16/08",
     "13/09",
     "11/10",
     "08/11",
     "06/12"
    ]
   }
  }
 },
 "2": {
  "nom": "Zone 2",
  "c": "#E91E8C",
  "rues": [
   "Rue des Alouettes",
   "Rue de l'Arsenal",
   "Rue de l'Athénée",
   "Rue Barre Saint-Brice",
   "Rue du Becquerelle",
   "Rue Beyaert",
   "Rue des Bouchers Saint-Brice",
   "Rue des Brasseurs",
   "Chemin de Breuze",
   "Rue des Campeaux",
   "Rue Robert Campin",
   "Place Victor Carbonnelle",
   "Rue Catrice",
   "Rue des Champs",
   "Rue du Château",
   "Rue Childéric",
   "Place Clovis",
   "Rue des Colibris",
   "Rue de Cordes",
   "Place Crombez",
   "Rue du Curé du Château",
   "Ruelle Dalluin",
   "Avenue Delmée",
   "Boulevard Delwart",
   "Boulevard des Déportés",
   "Rue du Désert",
   "Quai Dumon",
   "Boulevard Eisenhower",
   "Rue de l'Epinette",
   "Rue du Follet",
   "Avenue des Frères Haeghe",
   "Rue des Grillons",
   "Chemin du Gros Dorain",
   "Rue des Hirondelles",
   "Rue Joseph Hoyois",
   "Rue des Jardins",
   "Rue Jeanne d'Arc",
   "Avenue Leray",
   "Rue du Limousin",
   "Rue des Magasins",
   "Rue des Mazinques",
   "Rue de Monnel",
   "Rue Morel",
   "Carrière du Moulin des Pierres",
   "Boulevard des Nerviens",
   "Rue du Nord",
   "Avenue Henri Paris",
   "Rue de la Planche",
   "Rue du Pont",
   "Rue de Rasse",
   "Rue du Rempart",
   "Chaussée de Renaix",
   "Rue Royale",
   "Quai Saint-Brice",
   "Rue Saint-Bruno",
   "Avenue Résidence Saint-Marcq",
   "Clos Saint-Marcq",
   "Quai Andreï Sakharov",
   "Rue du Sondart",
   "Avenue Van Cutsem",
   "Place Verte",
   "Quai des Vicinaux",
   "Rue du Vingt-Quatre Août",
   "Rue des Volontaires",
   "Avenue Wimbaut",
   "Chemin 38",
   "Rue Bob Morane",
   "Rue de Breuze",
   "Rue du Follet",
   "Chaussée de Renaix",
   "Chaussée de Renaix (numéros pairs)"
  ],
  "ruesC": [
   [
    "Tournai",
    "Rue des Alouettes"
   ],
   [
    "Tournai",
    "Rue de l'Arsenal"
   ],
   [
    "Tournai",
    "Rue de l'Athénée"
   ],
   [
    "Tournai",
    "Rue Barre Saint-Brice"
   ],
   [
    "Tournai",
    "Rue du Becquerelle"
   ],
   [
    "Tournai",
    "Rue Beyaert"
   ],
   [
    "Tournai",
    "Rue des Bouchers Saint-Brice"
   ],
   [
    "Tournai",
    "Rue des Brasseurs"
   ],
   [
    "Tournai",
    "Chemin de Breuze"
   ],
   [
    "Tournai",
    "Rue des Campeaux"
   ],
   [
    "Tournai",
    "Rue Robert Campin"
   ],
   [
    "Tournai",
    "Place Victor Carbonnelle"
   ],
   [
    "Tournai",
    "Rue Catrice"
   ],
   [
    "Tournai",
    "Rue des Champs"
   ],
   [
    "Tournai",
    "Rue du Château"
   ],
   [
    "Tournai",
    "Rue Childéric"
   ],
   [
    "Tournai",
    "Place Clovis"
   ],
   [
    "Tournai",
    "Rue des Colibris"
   ],
   [
    "Tournai",
    "Rue de Cordes"
   ],
   [
    "Tournai",
    "Place Crombez"
   ],
   [
    "Tournai",
    "Rue du Curé du Château"
   ],
   [
    "Tournai",
    "Ruelle Dalluin"
   ],
   [
    "Tournai",
    "Avenue Delmée"
   ],
   [
    "Tournai",
    "Boulevard Delwart"
   ],
   [
    "Tournai",
    "Boulevard des Déportés"
   ],
   [
    "Tournai",
    "Rue du Désert"
   ],
   [
    "Tournai",
    "Quai Dumon"
   ],
   [
    "Tournai",
    "Boulevard Eisenhower"
   ],
   [
    "Tournai",
    "Rue de l'Epinette"
   ],
   [
    "Tournai",
    "Rue du Follet"
   ],
   [
    "Tournai",
    "Avenue des Frères Haeghe"
   ],
   [
    "Tournai",
    "Rue des Grillons"
   ],
   [
    "Tournai",
    "Chemin du Gros Dorain"
   ],
   [
    "Tournai",
    "Rue des Hirondelles"
   ],
   [
    "Tournai",
    "Rue Joseph Hoyois"
   ],
   [
    "Tournai",
    "Rue des Jardins"
   ],
   [
    "Tournai",
    "Rue Jeanne d'Arc"
   ],
   [
    "Tournai",
    "Avenue Leray"
   ],
   [
    "Tournai",
    "Rue du Limousin"
   ],
   [
    "Tournai",
    "Rue des Magasins"
   ],
   [
    "Tournai",
    "Rue des Mazinques"
   ],
   [
    "Tournai",
    "Rue de Monnel"
   ],
   [
    "Tournai",
    "Rue Morel"
   ],
   [
    "Tournai",
    "Carrière du Moulin des Pierres"
   ],
   [
    "Tournai",
    "Boulevard des Nerviens"
   ],
   [
    "Tournai",
    "Rue du Nord"
   ],
   [
    "Tournai",
    "Avenue Henri Paris"
   ],
   [
    "Tournai",
    "Rue de la Planche"
   ],
   [
    "Tournai",
    "Rue du Pont"
   ],
   [
    "Tournai",
    "Rue de Rasse"
   ],
   [
    "Tournai",
    "Rue du Rempart"
   ],
   [
    "Tournai",
    "Chaussée de Renaix"
   ],
   [
    "Tournai",
    "Rue Royale"
   ],
   [
    "Tournai",
    "Quai Saint-Brice"
   ],
   [
    "Tournai",
    "Rue Saint-Bruno"
   ],
   [
    "Tournai",
    "Avenue Résidence Saint-Marcq"
   ],
   [
    "Tournai",
    "Clos Saint-Marcq"
   ],
   [
    "Tournai",
    "Quai Andreï Sakharov"
   ],
   [
    "Tournai",
    "Rue du Sondart"
   ],
   [
    "Tournai",
    "Avenue Van Cutsem"
   ],
   [
    "Tournai",
    "Place Verte"
   ],
   [
    "Tournai",
    "Quai des Vicinaux"
   ],
   [
    "Tournai",
    "Rue du Vingt-Quatre Août"
   ],
   [
    "Tournai",
    "Rue des Volontaires"
   ],
   [
    "Tournai",
    "Avenue Wimbaut"
   ],
   [
    "Tournai",
    "Chemin 38"
   ],
   [
    "Kain",
    "Rue Bob Morane"
   ],
   [
    "Kain",
    "Rue de Breuze"
   ],
   [
    "Kain",
    "Rue du Follet"
   ],
   [
    "Kain",
    "Chaussée de Renaix"
   ],
   [
    "Rumillies",
    "Chaussée de Renaix (numéros pairs)"
   ]
  ],
  "communes": [
   "Kain",
   "Rumillies",
   "Tournai"
  ],
  "cal": {
   "2026": {
    "pmc": [
     "12/01",
     "26/01",
     "09/02",
     "23/02",
     "09/03",
     "23/03",
     "11/04",
     "20/04",
     "04/05",
     "18/05",
     "01/06",
     "15/06",
     "29/06",
     "13/07",
     "27/07",
     "10/08",
     "24/08",
     "07/09",
     "21/09",
     "05/10",
     "19/10",
     "02/11",
     "16/11",
     "30/11",
     "14/12",
     "28/12"
    ],
    "cart": [
     "05/01",
     "02/02",
     "02/03",
     "30/03",
     "27/04",
     "30/05",
     "22/06",
     "20/07",
     "17/08",
     "14/09",
     "12/10",
     "09/11",
     "07/12"
    ]
   },
   "2027": {
    "pmc": [
     "11/01",
     "25/01",
     "08/02",
     "22/02",
     "08/03",
     "22/03",
     "05/04",
     "19/04",
     "03/05",
     "22/05",
     "31/05",
     "14/06",
     "28/06",
     "12/07",
     "26/07",
     "09/08",
     "23/08",
     "06/09",
     "20/09",
     "04/10",
     "18/10",
     "06/11",
     "15/11",
     "29/11",
     "13/12",
     "27/12"
    ],
    "cart": [
     "04/01",
     "01/02",
     "01/03",
     "03/04",
     "26/04",
     "24/05",
     "21/06",
     "19/07",
     "16/08",
     "13/09",
     "11/10",
     "08/11",
     "06/12"
    ]
   }
  }
 },
 "3": {
  "nom": "Zone 3",
  "c": "#00AA00",
  "rues": [
   "Rue d'Amour",
   "Chemin de la Barque",
   "Rue Bas Follet",
   "Rue Basse Couture",
   "Rue des Bastions",
   "Avenue Bozière",
   "Chaussée de Bruxelles (avant le pont de l'autoroute vers Bruxelles = Zone 3 / après le pont = Zone 10)",
   "Rue Pierre Caille",
   "Rue Cambron",
   "Résidence Chaufours",
   "Rue Clercamps",
   "Rue Léonard Colmant",
   "Boulevard des Combattants",
   "Résidence des Croisiers",
   "Rue des Croisiers",
   "Avenue Decraene",
   "Avenue commandant Delahaye",
   "Rue Germaine Devalet",
   "Avenue Hélène Dutrieu",
   "Rue Fleurie",
   "Chemin du Four l'Estienne",
   "Rue Galterie Saint-Jean",
   "Rue du Glategnies",
   "Allée des Groseilliers",
   "Rue Haigne",
   "Chemin Joseph Lacasse",
   "Rue de Leuze",
   "Quai du Luchet d'Antoing",
   "Rue de la Lys",
   "Rue de Marvis",
   "Rue Jean-Baptiste Moens",
   "Chemin Montagne",
   "Imp. de la rue des Moulins",
   "Rue des Moulins",
   "Rue du Moulin de Marvis",
   "Allée des Mûriers",
   "Rue de l'Orient",
   "Rue de la Paix",
   "Rue Paul Pastur",
   "Rue du Pâturage",
   "Quai du Pays Blanc",
   "Place Gabrielle Petit",
   "Place Herman Planque",
   "Résidence Pont de l'Arche",
   "Allée des Princes D'Allain",
   "Rue du Quesnoy",
   "Rue du 1er Régiment de Chasseurs à Cheval",
   "Rue Rifflée",
   "Chemin de Ronde",
   "Rue Saint-Brice",
   "Rue Saint-Jean",
   "Rue du Sceau",
   "Rue des Six Filles",
   "Rue des Sœurs de Charité",
   "Vieux Chemin de Saint-Amand",
   "Quai Vifquin",
   "Boulevard Walter de Marvis",
   "Rue de Warchin",
   "Rue 11e d'Artillerie",
   "Chemin 55",
   "Chemin 94",
   "Voie des Baudets",
   "Résidence Alfred Bausier",
   "Rue Boucher",
   "Logis Paul Carette",
   "Place René Desclée",
   "Place Jean-Baptiste Glorieux",
   "Rue de l'Hôpital",
   "Clos Edmond Leclercq",
   "Rue Docteur Emmanuel Lecocq",
   "Rue des Propriétaires",
   "Couture des Trois Oignons",
   "Vieux Chemin d'Ath (avant le pont de l'autoroute = Zone 3 / après le pont = Zone 6)",
   "Rue Jean Winance"
  ],
  "ruesC": [
   [
    "Tournai",
    "Rue d'Amour"
   ],
   [
    "Tournai",
    "Chemin de la Barque"
   ],
   [
    "Tournai",
    "Rue Bas Follet"
   ],
   [
    "Tournai",
    "Rue Basse Couture"
   ],
   [
    "Tournai",
    "Rue des Bastions"
   ],
   [
    "Tournai",
    "Avenue Bozière"
   ],
   [
    "Tournai",
    "Chaussée de Bruxelles (avant le pont de l'autoroute vers Bruxelles = Zone 3 / après le pont = Zone 10)"
   ],
   [
    "Tournai",
    "Rue Pierre Caille"
   ],
   [
    "Tournai",
    "Rue Cambron"
   ],
   [
    "Tournai",
    "Résidence Chaufours"
   ],
   [
    "Tournai",
    "Rue Clercamps"
   ],
   [
    "Tournai",
    "Rue Léonard Colmant"
   ],
   [
    "Tournai",
    "Boulevard des Combattants"
   ],
   [
    "Tournai",
    "Résidence des Croisiers"
   ],
   [
    "Tournai",
    "Rue des Croisiers"
   ],
   [
    "Tournai",
    "Avenue Decraene"
   ],
   [
    "Tournai",
    "Avenue commandant Delahaye"
   ],
   [
    "Tournai",
    "Rue Germaine Devalet"
   ],
   [
    "Tournai",
    "Avenue Hélène Dutrieu"
   ],
   [
    "Tournai",
    "Rue Fleurie"
   ],
   [
    "Tournai",
    "Chemin du Four l'Estienne"
   ],
   [
    "Tournai",
    "Rue Galterie Saint-Jean"
   ],
   [
    "Tournai",
    "Rue du Glategnies"
   ],
   [
    "Tournai",
    "Allée des Groseilliers"
   ],
   [
    "Tournai",
    "Rue Haigne"
   ],
   [
    "Tournai",
    "Chemin Joseph Lacasse"
   ],
   [
    "Tournai",
    "Rue de Leuze"
   ],
   [
    "Tournai",
    "Quai du Luchet d'Antoing"
   ],
   [
    "Tournai",
    "Rue de la Lys"
   ],
   [
    "Tournai",
    "Rue de Marvis"
   ],
   [
    "Tournai",
    "Rue Jean-Baptiste Moens"
   ],
   [
    "Tournai",
    "Chemin Montagne"
   ],
   [
    "Tournai",
    "Imp. de la rue des Moulins"
   ],
   [
    "Tournai",
    "Rue des Moulins"
   ],
   [
    "Tournai",
    "Rue du Moulin de Marvis"
   ],
   [
    "Tournai",
    "Allée des Mûriers"
   ],
   [
    "Tournai",
    "Rue de l'Orient"
   ],
   [
    "Tournai",
    "Rue de la Paix"
   ],
   [
    "Tournai",
    "Rue Paul Pastur"
   ],
   [
    "Tournai",
    "Rue du Pâturage"
   ],
   [
    "Tournai",
    "Quai du Pays Blanc"
   ],
   [
    "Tournai",
    "Place Gabrielle Petit"
   ],
   [
    "Tournai",
    "Place Herman Planque"
   ],
   [
    "Tournai",
    "Résidence Pont de l'Arche"
   ],
   [
    "Tournai",
    "Allée des Princes D'Allain"
   ],
   [
    "Tournai",
    "Rue du Quesnoy"
   ],
   [
    "Tournai",
    "Rue du 1er Régiment de Chasseurs à Cheval"
   ],
   [
    "Tournai",
    "Rue Rifflée"
   ],
   [
    "Tournai",
    "Chemin de Ronde"
   ],
   [
    "Tournai",
    "Rue Saint-Brice"
   ],
   [
    "Tournai",
    "Rue Saint-Jean"
   ],
   [
    "Tournai",
    "Rue du Sceau"
   ],
   [
    "Tournai",
    "Rue des Six Filles"
   ],
   [
    "Tournai",
    "Rue des Sœurs de Charité"
   ],
   [
    "Tournai",
    "Vieux Chemin de Saint-Amand"
   ],
   [
    "Tournai",
    "Quai Vifquin"
   ],
   [
    "Tournai",
    "Boulevard Walter de Marvis"
   ],
   [
    "Tournai",
    "Rue de Warchin"
   ],
   [
    "Tournai",
    "Rue 11e d'Artillerie"
   ],
   [
    "Tournai",
    "Chemin 55"
   ],
   [
    "Tournai",
    "Chemin 94"
   ],
   [
    "Warchin",
    "Voie des Baudets"
   ],
   [
    "Warchin",
    "Résidence Alfred Bausier"
   ],
   [
    "Warchin",
    "Rue Boucher"
   ],
   [
    "Warchin",
    "Logis Paul Carette"
   ],
   [
    "Warchin",
    "Place René Desclée"
   ],
   [
    "Warchin",
    "Place Jean-Baptiste Glorieux"
   ],
   [
    "Warchin",
    "Rue de l'Hôpital"
   ],
   [
    "Warchin",
    "Clos Edmond Leclercq"
   ],
   [
    "Warchin",
    "Rue Docteur Emmanuel Lecocq"
   ],
   [
    "Warchin",
    "Rue des Propriétaires"
   ],
   [
    "Warchin",
    "Couture des Trois Oignons"
   ],
   [
    "Warchin",
    "Vieux Chemin d'Ath (avant le pont de l'autoroute = Zone 3 / après le pont = Zone 6)"
   ],
   [
    "Warchin",
    "Rue Jean Winance"
   ]
  ],
  "communes": [
   "Tournai",
   "Warchin"
  ],
  "cal": {
   "2026": {
    "pmc": [
     "05/01",
     "19/01",
     "02/02",
     "16/02",
     "02/03",
     "16/03",
     "30/03",
     "13/04",
     "27/04",
     "11/05",
     "30/05",
     "08/06",
     "22/06",
     "06/07",
     "20/07",
     "03/08",
     "17/08",
     "31/08",
     "14/09",
     "28/09",
     "12/10",
     "26/10",
     "09/11",
     "23/11",
     "07/12",
     "21/12"
    ],
    "cart": [
     "05/01",
     "02/02",
     "02/03",
     "30/03",
     "27/04",
     "30/05",
     "22/06",
     "20/07",
     "17/08",
     "14/09",
     "12/10",
     "09/11",
     "07/12"
    ]
   },
   "2027": {
    "pmc": [
     "04/01",
     "18/01",
     "01/02",
     "15/02",
     "01/03",
     "15/03",
     "03/04",
     "12/04",
     "26/04",
     "10/05",
     "24/05",
     "07/06",
     "21/06",
     "05/07",
     "19/07",
     "02/08",
     "16/08",
     "30/08",
     "13/09",
     "27/09",
     "11/10",
     "25/10",
     "08/11",
     "22/11",
     "06/12",
     "20/12"
    ],
    "cart": [
     "04/01",
     "01/02",
     "01/03",
     "03/04",
     "26/04",
     "24/05",
     "21/06",
     "19/07",
     "16/08",
     "13/09",
     "11/10",
     "08/11",
     "06/12"
    ]
   }
  }
 },
 "4": {
  "nom": "Zone 4",
  "c": "#9B59B6",
  "rues": [
   "Rue Albert Asou",
   "Rue Allard l'Olivier",
   "Rue As pois",
   "Rue des Aveugles",
   "Rue du Ballon",
   "Boulevard Bara",
   "Rue de Barges",
   "Rue des Bergers",
   "Rue de Bève",
   "Allée P. Bonduelle",
   "Rue H. Boulenger",
   "Piésinte du Bomart",
   "Rue des Carliers",
   "Rue du Chambge",
   "Rue du Chantier",
   "Av. du 3e Chasseurs à Pied",
   "Rue du Château l'Abbaye",
   "Rue Chercquefosse",
   "Rue de la Citadelle",
   "Rue des Clairisses",
   "Rue Cottrel",
   "Rue Despars",
   "Rue Dewasmes",
   "Réduit des Dominicains",
   "Rue Dorez",
   "Rue Duwez",
   "Rue de l'Enclos St-Martin",
   "Rue d'Espinoy",
   "Rue de l'Esplanade",
   "Avenue des Etats-Unis",
   "Rue Fauquez",
   "Rue des Filles-Dieu",
   "Rue Fontenoy",
   "Rue des Fougères",
   "Rue de France",
   "Rue Garnier",
   "Grand'Place",
   "Drève du Génie (côté rue des Bergers)",
   "Rue A. Hennebicq",
   "Rue des Ingers",
   "Rue des Jésuites",
   "Rue de la Justice",
   "Boulevard Lalaing",
   "Rue Octave Leduc",
   "Place de Lille",
   "Rue de la Loucherie",
   "Rue Madame",
   "Rue Massenet",
   "Rue des Maux",
   "Rue Jean de Mesgrigny",
   "Ruelle des Moines",
   "Avenue Montgomery",
   "Drève Albert Moulin",
   "Place de Nédonchel",
   "Rue Jean Note",
   "Place du Palais de Justice",
   "Rue des Paniers",
   "Rue du Parc",
   "Place Roger de le Pasture",
   "Rue des Patriotes Fusillés",
   "Rue des Petits Récollets",
   "Rue Général Piron",
   "Quai des Poissonsceaux",
   "Rue Primetier",
   "Rue de la Prison",
   "Rue des Procureurs",
   "Rue des Puits l'Eau (partie haute - partie basse = Zone 5)",
   "Rue des Récollets",
   "Cul-de-sac rue des Récollets",
   "Place Reine Astrid",
   "Rue Roc Saint-Nicaise",
   "Rue Rogier",
   "Boulevard du Roi Albert",
   "Rue Roquette Saint-Nicaise",
   "Rue Général Ruquoy",
   "Chaussée de Saint-Amand",
   "Rue Sainte-Catherine",
   "Rue Saint-Georges",
   "Rue Saint-Martin",
   "Rue de Saint-Maur",
   "Rue Saint-Piat",
   "Réduit des Sions",
   "Rue des Sports",
   "Quai Taille-Pierres",
   "Rue de la Tête d'Or",
   "Rue Tour Canteraine",
   "Rue de la Ture",
   "Rue Vauban",
   "Vieux Marché au Beurre",
   "Rue de la Wallonie"
  ],
  "ruesC": [
   [
    "Tournai",
    "Rue Albert Asou"
   ],
   [
    "Tournai",
    "Rue Allard l'Olivier"
   ],
   [
    "Tournai",
    "Rue As pois"
   ],
   [
    "Tournai",
    "Rue des Aveugles"
   ],
   [
    "Tournai",
    "Rue du Ballon"
   ],
   [
    "Tournai",
    "Boulevard Bara"
   ],
   [
    "Tournai",
    "Rue de Barges"
   ],
   [
    "Tournai",
    "Rue des Bergers"
   ],
   [
    "Tournai",
    "Rue de Bève"
   ],
   [
    "Tournai",
    "Allée P. Bonduelle"
   ],
   [
    "Tournai",
    "Rue H. Boulenger"
   ],
   [
    "Tournai",
    "Piésinte du Bomart"
   ],
   [
    "Tournai",
    "Rue des Carliers"
   ],
   [
    "Tournai",
    "Rue du Chambge"
   ],
   [
    "Tournai",
    "Rue du Chantier"
   ],
   [
    "Tournai",
    "Av. du 3e Chasseurs à Pied"
   ],
   [
    "Tournai",
    "Rue du Château l'Abbaye"
   ],
   [
    "Tournai",
    "Rue Chercquefosse"
   ],
   [
    "Tournai",
    "Rue de la Citadelle"
   ],
   [
    "Tournai",
    "Rue des Clairisses"
   ],
   [
    "Tournai",
    "Rue Cottrel"
   ],
   [
    "Tournai",
    "Rue Despars"
   ],
   [
    "Tournai",
    "Rue Dewasmes"
   ],
   [
    "Tournai",
    "Réduit des Dominicains"
   ],
   [
    "Tournai",
    "Rue Dorez"
   ],
   [
    "Tournai",
    "Rue Duwez"
   ],
   [
    "Tournai",
    "Rue de l'Enclos St-Martin"
   ],
   [
    "Tournai",
    "Rue d'Espinoy"
   ],
   [
    "Tournai",
    "Rue de l'Esplanade"
   ],
   [
    "Tournai",
    "Avenue des Etats-Unis"
   ],
   [
    "Tournai",
    "Rue Fauquez"
   ],
   [
    "Tournai",
    "Rue des Filles-Dieu"
   ],
   [
    "Tournai",
    "Rue Fontenoy"
   ],
   [
    "Tournai",
    "Rue des Fougères"
   ],
   [
    "Tournai",
    "Rue de France"
   ],
   [
    "Tournai",
    "Rue Garnier"
   ],
   [
    "Tournai",
    "Grand'Place"
   ],
   [
    "Tournai",
    "Drève du Génie (côté rue des Bergers)"
   ],
   [
    "Tournai",
    "Rue A. Hennebicq"
   ],
   [
    "Tournai",
    "Rue des Ingers"
   ],
   [
    "Tournai",
    "Rue des Jésuites"
   ],
   [
    "Tournai",
    "Rue de la Justice"
   ],
   [
    "Tournai",
    "Boulevard Lalaing"
   ],
   [
    "Tournai",
    "Rue Octave Leduc"
   ],
   [
    "Tournai",
    "Place de Lille"
   ],
   [
    "Tournai",
    "Rue de la Loucherie"
   ],
   [
    "Tournai",
    "Rue Madame"
   ],
   [
    "Tournai",
    "Rue Massenet"
   ],
   [
    "Tournai",
    "Rue des Maux"
   ],
   [
    "Tournai",
    "Rue Jean de Mesgrigny"
   ],
   [
    "Tournai",
    "Ruelle des Moines"
   ],
   [
    "Tournai",
    "Avenue Montgomery"
   ],
   [
    "Tournai",
    "Drève Albert Moulin"
   ],
   [
    "Tournai",
    "Place de Nédonchel"
   ],
   [
    "Tournai",
    "Rue Jean Note"
   ],
   [
    "Tournai",
    "Place du Palais de Justice"
   ],
   [
    "Tournai",
    "Rue des Paniers"
   ],
   [
    "Tournai",
    "Rue du Parc"
   ],
   [
    "Tournai",
    "Place Roger de le Pasture"
   ],
   [
    "Tournai",
    "Rue des Patriotes Fusillés"
   ],
   [
    "Tournai",
    "Rue des Petits Récollets"
   ],
   [
    "Tournai",
    "Rue Général Piron"
   ],
   [
    "Tournai",
    "Quai des Poissonsceaux"
   ],
   [
    "Tournai",
    "Rue Primetier"
   ],
   [
    "Tournai",
    "Rue de la Prison"
   ],
   [
    "Tournai",
    "Rue des Procureurs"
   ],
   [
    "Tournai",
    "Rue des Puits l'Eau (partie haute - partie basse = Zone 5)"
   ],
   [
    "Tournai",
    "Rue des Récollets"
   ],
   [
    "Tournai",
    "Cul-de-sac rue des Récollets"
   ],
   [
    "Tournai",
    "Place Reine Astrid"
   ],
   [
    "Tournai",
    "Rue Roc Saint-Nicaise"
   ],
   [
    "Tournai",
    "Rue Rogier"
   ],
   [
    "Tournai",
    "Boulevard du Roi Albert"
   ],
   [
    "Tournai",
    "Rue Roquette Saint-Nicaise"
   ],
   [
    "Tournai",
    "Rue Général Ruquoy"
   ],
   [
    "Tournai",
    "Chaussée de Saint-Amand"
   ],
   [
    "Tournai",
    "Rue Sainte-Catherine"
   ],
   [
    "Tournai",
    "Rue Saint-Georges"
   ],
   [
    "Tournai",
    "Rue Saint-Martin"
   ],
   [
    "Tournai",
    "Rue de Saint-Maur"
   ],
   [
    "Tournai",
    "Rue Saint-Piat"
   ],
   [
    "Tournai",
    "Réduit des Sions"
   ],
   [
    "Tournai",
    "Rue des Sports"
   ],
   [
    "Tournai",
    "Quai Taille-Pierres"
   ],
   [
    "Tournai",
    "Rue de la Tête d'Or"
   ],
   [
    "Tournai",
    "Rue Tour Canteraine"
   ],
   [
    "Tournai",
    "Rue de la Ture"
   ],
   [
    "Tournai",
    "Rue Vauban"
   ],
   [
    "Tournai",
    "Vieux Marché au Beurre"
   ],
   [
    "Tournai",
    "Rue de la Wallonie"
   ]
  ],
  "communes": [
   "Tournai"
  ],
  "cal": {
   "2026": {
    "pmc": [
     "03/01",
     "15/01",
     "29/01",
     "12/02",
     "26/02",
     "12/03",
     "26/03",
     "09/04",
     "23/04",
     "07/05",
     "21/05",
     "04/06",
     "18/06",
     "02/07",
     "16/07",
     "30/07",
     "13/08",
     "27/08",
     "10/09",
     "24/09",
     "08/10",
     "22/10",
     "05/11",
     "19/11",
     "03/12",
     "17/12",
     "31/12"
    ],
    "cart": [
     "22/01",
     "19/02",
     "19/03",
     "16/04",
     "16/05",
     "11/06",
     "09/07",
     "06/08",
     "03/09",
     "01/10",
     "29/10",
     "26/11",
     "24/12"
    ]
   },
   "2027": {
    "pmc": [
     "14/01",
     "28/01",
     "11/02",
     "25/02",
     "11/03",
     "25/03",
     "08/04",
     "22/04",
     "08/05",
     "20/05",
     "03/06",
     "17/06",
     "01/07",
     "15/07",
     "29/07",
     "12/08",
     "26/08",
     "09/09",
     "23/09",
     "07/10",
     "21/10",
     "04/11",
     "18/11",
     "02/12",
     "16/12",
     "30/12"
    ],
    "cart": [
     "21/01",
     "18/02",
     "18/03",
     "15/04",
     "13/05",
     "10/06",
     "08/07",
     "05/08",
     "02/09",
     "30/09",
     "28/10",
     "25/11",
     "23/12"
    ]
   }
  }
 },
 "5": {
  "nom": "Zone 5",
  "c": "#E74C3C",
  "rues": [
   "Impasse de l'Abbaye des Prés",
   "Rue A. Allard",
   "Rue de l'Arbalète",
   "Rue des Augustins",
   "Rue Bas Quartier",
   "Enclos du Béguinage",
   "Rue Blandinoise",
   "Rue Bonne Maison",
   "Rue des Bouchers Saint-Jacques",
   "Avenue des Bouleaux",
   "Rue du Bourdon Saint-Jacques",
   "Rue des Carmes",
   "Rue des Chapeliers",
   "Rue des Cheoncq Clotiers",
   "Rue du Chevet Saint-Pierre",
   "Rue des Choraux",
   "Rue Claquedent",
   "Rue des Cloches",
   "Rue de la Construction",
   "Rue de la Cordonnerie",
   "Rue des Corriers",
   "Rue de Courtrai",
   "Rue de la Culture",
   "Rue du Curé Notre-Dame",
   "Rue du Cygne",
   "Impasse de la rue du Cygne",
   "Rue Dame Odile",
   "Avenue De Gaulle",
   "Place Victor Deron",
   "Ruelle Desprets",
   "Rue Aimable Dutrieux",
   "Rue de l'Ecole",
   "Rue de l'Ecorcherie",
   "Ruelle d'Ennetières",
   "Avenue des Erables",
   "Place de l'Evêché",
   "Rue Floc à Brebis",
   "Rue Fondation Follereau",
   "Rue des Fosses",
   "Rue des Foulons",
   "Rue du Four Chapitre",
   "Avenue des Frères Rimbaut",
   "Ruelle du Fretel",
   "Rue Frinoise",
   "Rue B. Frison",
   "Rue Gallait",
   "Rue du Grain d'Or",
   "Rue A. Hespel",
   "Rue de l'Hôpital Notre-Dame",
   "Place Paul-Emile Janson",
   "Rue de Lannoy",
   "Rue de la Lanterne",
   "Boulevard Léopold",
   "Rue du Logis",
   "Rue du Louvre",
   "Rue de la Madeleine",
   "Terrasse de la Madeleine",
   "Rue du Marché au Jambon",
   "Quai du Marché au Poisson",
   "Rue Charles Mauroy",
   "Rue du Mont de Piété",
   "Rue Muche-Vache",
   "Ruelle de la Nève",
   "Ruelle des Noirets",
   "Quai Notre-Dame",
   "Placette aux Oignons",
   "Rue des Orfèvres",
   "Rue du Palais Saint-Jacques",
   "Rue de Paris",
   "Rue Perdue",
   "Rue François-Joseph Peterinck",
   "Rue Piquet",
   "Rue Poissonnière",
   "Rue du Pot d'Etain",
   "Rue de la Prévoyance",
   "Rue des Puits l'Eau (partie basse - partie haute = Zone 4)",
   "Rue du Puits Wagnon",
   "Rue Georges Rodenbach",
   "Rue Sainte-Croix",
   "Rue Saint-Eleuthère (totalité de la rue)",
   "Rue Saint-Jacques",
   "Place Saint-Pierre",
   "Quai des Salines",
   "Avenue des Sapins",
   "Avenue du Saule",
   "Rue des Sept Fontaines",
   "Rue des Sœurs Noires",
   "Rue Soil de Moriame",
   "Avenue des Sorbiers",
   "Rue de la Tête d'Argent",
   "Rue de la Triperie",
   "Avenue de Troyes",
   "Rue Edouard Valcke",
   "Avenue du Val d'Orcq",
   "Vieux Marché aux Poteries",
   "Rue de l'Yser"
  ],
  "ruesC": [
   [
    "Tournai",
    "Impasse de l'Abbaye des Prés"
   ],
   [
    "Tournai",
    "Rue A. Allard"
   ],
   [
    "Tournai",
    "Rue de l'Arbalète"
   ],
   [
    "Tournai",
    "Rue des Augustins"
   ],
   [
    "Tournai",
    "Rue Bas Quartier"
   ],
   [
    "Tournai",
    "Enclos du Béguinage"
   ],
   [
    "Tournai",
    "Rue Blandinoise"
   ],
   [
    "Tournai",
    "Rue Bonne Maison"
   ],
   [
    "Tournai",
    "Rue des Bouchers Saint-Jacques"
   ],
   [
    "Tournai",
    "Avenue des Bouleaux"
   ],
   [
    "Tournai",
    "Rue du Bourdon Saint-Jacques"
   ],
   [
    "Tournai",
    "Rue des Carmes"
   ],
   [
    "Tournai",
    "Rue des Chapeliers"
   ],
   [
    "Tournai",
    "Rue des Cheoncq Clotiers"
   ],
   [
    "Tournai",
    "Rue du Chevet Saint-Pierre"
   ],
   [
    "Tournai",
    "Rue des Choraux"
   ],
   [
    "Tournai",
    "Rue Claquedent"
   ],
   [
    "Tournai",
    "Rue des Cloches"
   ],
   [
    "Tournai",
    "Rue de la Construction"
   ],
   [
    "Tournai",
    "Rue de la Cordonnerie"
   ],
   [
    "Tournai",
    "Rue des Corriers"
   ],
   [
    "Tournai",
    "Rue de Courtrai"
   ],
   [
    "Tournai",
    "Rue de la Culture"
   ],
   [
    "Tournai",
    "Rue du Curé Notre-Dame"
   ],
   [
    "Tournai",
    "Rue du Cygne"
   ],
   [
    "Tournai",
    "Impasse de la rue du Cygne"
   ],
   [
    "Tournai",
    "Rue Dame Odile"
   ],
   [
    "Tournai",
    "Avenue De Gaulle"
   ],
   [
    "Tournai",
    "Place Victor Deron"
   ],
   [
    "Tournai",
    "Ruelle Desprets"
   ],
   [
    "Tournai",
    "Rue Aimable Dutrieux"
   ],
   [
    "Tournai",
    "Rue de l'Ecole"
   ],
   [
    "Tournai",
    "Rue de l'Ecorcherie"
   ],
   [
    "Tournai",
    "Ruelle d'Ennetières"
   ],
   [
    "Tournai",
    "Avenue des Erables"
   ],
   [
    "Tournai",
    "Place de l'Evêché"
   ],
   [
    "Tournai",
    "Rue Floc à Brebis"
   ],
   [
    "Tournai",
    "Rue Fondation Follereau"
   ],
   [
    "Tournai",
    "Rue des Fosses"
   ],
   [
    "Tournai",
    "Rue des Foulons"
   ],
   [
    "Tournai",
    "Rue du Four Chapitre"
   ],
   [
    "Tournai",
    "Avenue des Frères Rimbaut"
   ],
   [
    "Tournai",
    "Ruelle du Fretel"
   ],
   [
    "Tournai",
    "Rue Frinoise"
   ],
   [
    "Tournai",
    "Rue B. Frison"
   ],
   [
    "Tournai",
    "Rue Gallait"
   ],
   [
    "Tournai",
    "Rue du Grain d'Or"
   ],
   [
    "Tournai",
    "Rue A. Hespel"
   ],
   [
    "Tournai",
    "Rue de l'Hôpital Notre-Dame"
   ],
   [
    "Tournai",
    "Place Paul-Emile Janson"
   ],
   [
    "Tournai",
    "Rue de Lannoy"
   ],
   [
    "Tournai",
    "Rue de la Lanterne"
   ],
   [
    "Tournai",
    "Boulevard Léopold"
   ],
   [
    "Tournai",
    "Rue du Logis"
   ],
   [
    "Tournai",
    "Rue du Louvre"
   ],
   [
    "Tournai",
    "Rue de la Madeleine"
   ],
   [
    "Tournai",
    "Terrasse de la Madeleine"
   ],
   [
    "Tournai",
    "Rue du Marché au Jambon"
   ],
   [
    "Tournai",
    "Quai du Marché au Poisson"
   ],
   [
    "Tournai",
    "Rue Charles Mauroy"
   ],
   [
    "Tournai",
    "Rue du Mont de Piété"
   ],
   [
    "Tournai",
    "Rue Muche-Vache"
   ],
   [
    "Tournai",
    "Ruelle de la Nève"
   ],
   [
    "Tournai",
    "Ruelle des Noirets"
   ],
   [
    "Tournai",
    "Quai Notre-Dame"
   ],
   [
    "Tournai",
    "Placette aux Oignons"
   ],
   [
    "Tournai",
    "Rue des Orfèvres"
   ],
   [
    "Tournai",
    "Rue du Palais Saint-Jacques"
   ],
   [
    "Tournai",
    "Rue de Paris"
   ],
   [
    "Tournai",
    "Rue Perdue"
   ],
   [
    "Tournai",
    "Rue François-Joseph Peterinck"
   ],
   [
    "Tournai",
    "Rue Piquet"
   ],
   [
    "Tournai",
    "Rue Poissonnière"
   ],
   [
    "Tournai",
    "Rue du Pot d'Etain"
   ],
   [
    "Tournai",
    "Rue de la Prévoyance"
   ],
   [
    "Tournai",
    "Rue des Puits l'Eau (partie basse - partie haute = Zone 4)"
   ],
   [
    "Tournai",
    "Rue du Puits Wagnon"
   ],
   [
    "Tournai",
    "Rue Georges Rodenbach"
   ],
   [
    "Tournai",
    "Rue Sainte-Croix"
   ],
   [
    "Tournai",
    "Rue Saint-Eleuthère (totalité de la rue)"
   ],
   [
    "Tournai",
    "Rue Saint-Jacques"
   ],
   [
    "Tournai",
    "Place Saint-Pierre"
   ],
   [
    "Tournai",
    "Quai des Salines"
   ],
   [
    "Tournai",
    "Avenue des Sapins"
   ],
   [
    "Tournai",
    "Avenue du Saule"
   ],
   [
    "Tournai",
    "Rue des Sept Fontaines"
   ],
   [
    "Tournai",
    "Rue des Sœurs Noires"
   ],
   [
    "Tournai",
    "Rue Soil de Moriame"
   ],
   [
    "Tournai",
    "Avenue des Sorbiers"
   ],
   [
    "Tournai",
    "Rue de la Tête d'Argent"
   ],
   [
    "Tournai",
    "Rue de la Triperie"
   ],
   [
    "Tournai",
    "Avenue de Troyes"
   ],
   [
    "Tournai",
    "Rue Edouard Valcke"
   ],
   [
    "Tournai",
    "Avenue du Val d'Orcq"
   ],
   [
    "Tournai",
    "Vieux Marché aux Poteries"
   ],
   [
    "Tournai",
    "Rue de l'Yser"
   ]
  ],
  "communes": [
   "Tournai"
  ],
  "cal": {
   "2026": {
    "pmc": [
     "03/01",
     "15/01",
     "29/01",
     "12/02",
     "26/02",
     "12/03",
     "26/03",
     "09/04",
     "23/04",
     "07/05",
     "21/05",
     "04/06",
     "18/06",
     "02/07",
     "16/07",
     "30/07",
     "13/08",
     "27/08",
     "10/09",
     "24/09",
     "08/10",
     "22/10",
     "05/11",
     "19/11",
     "03/12",
     "17/12",
     "31/12"
    ],
    "cart": [
     "03/01",
     "29/01",
     "26/02",
     "26/03",
     "23/04",
     "21/05",
     "18/06",
     "16/07",
     "13/08",
     "10/09",
     "08/10",
     "05/11",
     "03/12",
     "31/12"
    ]
   },
   "2027": {
    "pmc": [
     "14/01",
     "28/01",
     "11/02",
     "25/02",
     "11/03",
     "25/03",
     "08/04",
     "22/04",
     "08/05",
     "20/05",
     "03/06",
     "17/06",
     "01/07",
     "15/07",
     "29/07",
     "12/08",
     "26/08",
     "09/09",
     "23/09",
     "07/10",
     "21/10",
     "04/11",
     "18/11",
     "02/12",
     "16/12",
     "30/12"
    ],
    "cart": [
     "28/01",
     "25/02",
     "25/03",
     "22/04",
     "20/05",
     "17/06",
     "15/07",
     "12/08",
     "09/09",
     "07/10",
     "04/11",
     "02/12",
     "30/12"
    ]
   }
  }
 },
 "6": {
  "nom": "Zone 6",
  "c": "#E8836A",
  "rues": [
   "Chemin d'Ath",
   "Rue Aulnois",
   "Rue de la Barre",
   "Place de Béclers",
   "Hameau de Bekelet",
   "Hameau du Bois",
   "Rue du Broquet",
   "Rue de la Buissaie",
   "Rue Fayt",
   "Grand Chemin",
   "Rue Grand'Mazures",
   "Rue du Haut Hameau",
   "Rue du Haut Trieu",
   "Rue de Jauchelle",
   "Rue de Lahamaide",
   "Petit Chemin",
   "Rue Petrieux",
   "Rue Poireau",
   "Rue Relambu",
   "Rue de Rosières",
   "Rue de Thimougies",
   "Rue du Vert Bois",
   "Rue du Vert Chemin",
   "Rue de Wattines",
   "Rue Astrid",
   "Bas Gardin",
   "Rue du Bois de l'Allemont",
   "Résidence du Bourgeon",
   "Rue Cavée",
   "Rue des Déportés d'Havinnes",
   "Rue Fintiau",
   "Rue de Frasnes",
   "Grand Chemin",
   "Rue Haut Rejet",
   "Place Edmond Louviau",
   "Rue Machin",
   "Rue Maretiaux",
   "Rue du Relais",
   "Rue du Renard",
   "Rue du Roi Chevalier",
   "Vieux Chemin d'Ath",
   "Rue Basse",
   "Rue de la Besace",
   "Rue du Calvaire",
   "Rue de la Chapellerie",
   "Rue des Collines",
   "Rue de la Couture de Breuze",
   "Couture de Breuze",
   "Rue de la Fleur de Bouquette",
   "Chaussée de Frasnes",
   "Place de Melles",
   "Rue du Miroir",
   "Rue Trieu",
   "Rue Billemont",
   "Chemin du Bois du Mont",
   "Rue Boulière",
   "Rue du Bourdeau",
   "Brune Carrière",
   "Rue des Casernes",
   "Rue Crombrie",
   "Rue des Crupes",
   "Rue de l'Epine",
   "Rue de la Farinette",
   "Rue Robert-Lucien Geeraert",
   "Rue de la Goudinière",
   "Grand Rejet",
   "Rue Guerbion",
   "Rue Géo Libbrecht",
   "Rue Pierre Louis",
   "Place du Mont-Saint-Aubert",
   "Trieu Moriau",
   "Chemin des Pèlerins",
   "Rue des Pierrots",
   "Rue du Reposoir",
   "Avenue du Rinval",
   "Chemin du Vieux Comté",
   "Rue du Bardeau",
   "Chemin du Bosquet",
   "Rue de Brûle",
   "Chemin de la Cache-Ferrain",
   "Rue de Celles",
   "Rue du Château de Baudignies",
   "Rue du Fautril",
   "Rue de Fret-Arlemen",
   "Rue des Futaies",
   "Rue de Kain",
   "Chemin des Montants",
   "Rue d'Obigies",
   "Sentier de la Place",
   "Rue du Pochon",
   "Route Provinciale",
   "Rue de Quièvremont",
   "Rue du Rejet du Chat",
   "Rue Saint-Pierre",
   "Rue des Saules",
   "Route de Velaines",
   "Rue du Vieux Comté",
   "Rue Louis Bally",
   "Rue Bas Hameau",
   "Drève Boisac",
   "Rue Bourdeau",
   "Drève de Braffe",
   "Rue des Collines",
   "Rue Croisette",
   "Rue de l'Eglise Saint-Martin",
   "Chaussée de Frasnes",
   "Place de Quartes",
   "Rue Rigaux",
   "Rue Tordoir",
   "Chemin Willeries",
   "Quartier Albert",
   "Bas Rejet",
   "Rue Beauregard",
   "Rue Jean-Baptiste Carnoy",
   "Chasse à Prévost",
   "Rue du Corbeau",
   "Rue du Croquet",
   "Rue du Druguet",
   "Rue Alphonse Dufour",
   "Rue de la Ferme de Breuze",
   "Chaussée de Frasnes",
   "Rue Hotelhoge",
   "Rue de la Liberté",
   "Rue Monseigneur Dechamps",
   "Rue Nouvelle",
   "Rue Pont Arrosoir",
   "Rue des Remparts",
   "Chaussée de Renaix (numéros impairs)",
   "Chemin Royal",
   "Rue de la Solitude",
   "Rue des Templiers",
   "Rue de la Ferme du Préau",
   "Chaussée de Frasnes",
   "Rue Le Bas",
   "Rue Le Haut",
   "Rue de Melles",
   "Ruelle des Prés",
   "Rue Marie Renard",
   "Rue Rigaux",
   "Rue Saucelle",
   "Place de Thimougies",
   "Rue du Trieu",
   "Vieux Chemin d'Ath (après le pont de l'autoroute = Zone 6 / avant le pont = Zone 3)",
   "Rue Arthur Desénépart"
  ],
  "ruesC": [
   [
    "Béclers",
    "Chemin d'Ath"
   ],
   [
    "Béclers",
    "Rue Aulnois"
   ],
   [
    "Béclers",
    "Rue de la Barre"
   ],
   [
    "Béclers",
    "Place de Béclers"
   ],
   [
    "Béclers",
    "Hameau de Bekelet"
   ],
   [
    "Béclers",
    "Hameau du Bois"
   ],
   [
    "Béclers",
    "Rue du Broquet"
   ],
   [
    "Béclers",
    "Rue de la Buissaie"
   ],
   [
    "Béclers",
    "Rue Fayt"
   ],
   [
    "Béclers",
    "Grand Chemin"
   ],
   [
    "Béclers",
    "Rue Grand'Mazures"
   ],
   [
    "Béclers",
    "Rue du Haut Hameau"
   ],
   [
    "Béclers",
    "Rue du Haut Trieu"
   ],
   [
    "Béclers",
    "Rue de Jauchelle"
   ],
   [
    "Béclers",
    "Rue de Lahamaide"
   ],
   [
    "Béclers",
    "Petit Chemin"
   ],
   [
    "Béclers",
    "Rue Petrieux"
   ],
   [
    "Béclers",
    "Rue Poireau"
   ],
   [
    "Béclers",
    "Rue Relambu"
   ],
   [
    "Béclers",
    "Rue de Rosières"
   ],
   [
    "Béclers",
    "Rue de Thimougies"
   ],
   [
    "Béclers",
    "Rue du Vert Bois"
   ],
   [
    "Béclers",
    "Rue du Vert Chemin"
   ],
   [
    "Béclers",
    "Rue de Wattines"
   ],
   [
    "Havinnes",
    "Rue Astrid"
   ],
   [
    "Havinnes",
    "Bas Gardin"
   ],
   [
    "Havinnes",
    "Rue du Bois de l'Allemont"
   ],
   [
    "Havinnes",
    "Résidence du Bourgeon"
   ],
   [
    "Havinnes",
    "Rue Cavée"
   ],
   [
    "Havinnes",
    "Rue des Déportés d'Havinnes"
   ],
   [
    "Havinnes",
    "Rue Fintiau"
   ],
   [
    "Havinnes",
    "Rue de Frasnes"
   ],
   [
    "Havinnes",
    "Grand Chemin"
   ],
   [
    "Havinnes",
    "Rue Haut Rejet"
   ],
   [
    "Havinnes",
    "Place Edmond Louviau"
   ],
   [
    "Havinnes",
    "Rue Machin"
   ],
   [
    "Havinnes",
    "Rue Maretiaux"
   ],
   [
    "Havinnes",
    "Rue du Relais"
   ],
   [
    "Havinnes",
    "Rue du Renard"
   ],
   [
    "Havinnes",
    "Rue du Roi Chevalier"
   ],
   [
    "Havinnes",
    "Vieux Chemin d'Ath"
   ],
   [
    "Melles",
    "Rue Basse"
   ],
   [
    "Melles",
    "Rue de la Besace"
   ],
   [
    "Melles",
    "Rue du Calvaire"
   ],
   [
    "Melles",
    "Rue de la Chapellerie"
   ],
   [
    "Melles",
    "Rue des Collines"
   ],
   [
    "Melles",
    "Rue de la Couture de Breuze"
   ],
   [
    "Melles",
    "Couture de Breuze"
   ],
   [
    "Melles",
    "Rue de la Fleur de Bouquette"
   ],
   [
    "Melles",
    "Chaussée de Frasnes"
   ],
   [
    "Melles",
    "Place de Melles"
   ],
   [
    "Melles",
    "Rue du Miroir"
   ],
   [
    "Melles",
    "Rue Trieu"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue Billemont"
   ],
   [
    "Mont-Saint-Aubert",
    "Chemin du Bois du Mont"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue Boulière"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue du Bourdeau"
   ],
   [
    "Mont-Saint-Aubert",
    "Brune Carrière"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue des Casernes"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue Crombrie"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue des Crupes"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue de l'Epine"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue de la Farinette"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue Robert-Lucien Geeraert"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue de la Goudinière"
   ],
   [
    "Mont-Saint-Aubert",
    "Grand Rejet"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue Guerbion"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue Géo Libbrecht"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue Pierre Louis"
   ],
   [
    "Mont-Saint-Aubert",
    "Place du Mont-Saint-Aubert"
   ],
   [
    "Mont-Saint-Aubert",
    "Trieu Moriau"
   ],
   [
    "Mont-Saint-Aubert",
    "Chemin des Pèlerins"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue des Pierrots"
   ],
   [
    "Mont-Saint-Aubert",
    "Rue du Reposoir"
   ],
   [
    "Mont-Saint-Aubert",
    "Avenue du Rinval"
   ],
   [
    "Mont-Saint-Aubert",
    "Chemin du Vieux Comté"
   ],
   [
    "Mourcourt",
    "Rue du Bardeau"
   ],
   [
    "Mourcourt",
    "Chemin du Bosquet"
   ],
   [
    "Mourcourt",
    "Rue de Brûle"
   ],
   [
    "Mourcourt",
    "Chemin de la Cache-Ferrain"
   ],
   [
    "Mourcourt",
    "Rue de Celles"
   ],
   [
    "Mourcourt",
    "Rue du Château de Baudignies"
   ],
   [
    "Mourcourt",
    "Rue du Fautril"
   ],
   [
    "Mourcourt",
    "Rue de Fret-Arlemen"
   ],
   [
    "Mourcourt",
    "Rue des Futaies"
   ],
   [
    "Mourcourt",
    "Rue de Kain"
   ],
   [
    "Mourcourt",
    "Chemin des Montants"
   ],
   [
    "Mourcourt",
    "Rue d'Obigies"
   ],
   [
    "Mourcourt",
    "Sentier de la Place"
   ],
   [
    "Mourcourt",
    "Rue du Pochon"
   ],
   [
    "Mourcourt",
    "Route Provinciale"
   ],
   [
    "Mourcourt",
    "Rue de Quièvremont"
   ],
   [
    "Mourcourt",
    "Rue du Rejet du Chat"
   ],
   [
    "Mourcourt",
    "Rue Saint-Pierre"
   ],
   [
    "Mourcourt",
    "Rue des Saules"
   ],
   [
    "Mourcourt",
    "Route de Velaines"
   ],
   [
    "Mourcourt",
    "Rue du Vieux Comté"
   ],
   [
    "Quartes",
    "Rue Louis Bally"
   ],
   [
    "Quartes",
    "Rue Bas Hameau"
   ],
   [
    "Quartes",
    "Drève Boisac"
   ],
   [
    "Quartes",
    "Rue Bourdeau"
   ],
   [
    "Quartes",
    "Drève de Braffe"
   ],
   [
    "Quartes",
    "Rue des Collines"
   ],
   [
    "Quartes",
    "Rue Croisette"
   ],
   [
    "Quartes",
    "Rue de l'Eglise Saint-Martin"
   ],
   [
    "Quartes",
    "Chaussée de Frasnes"
   ],
   [
    "Quartes",
    "Place de Quartes"
   ],
   [
    "Quartes",
    "Rue Rigaux"
   ],
   [
    "Quartes",
    "Rue Tordoir"
   ],
   [
    "Quartes",
    "Chemin Willeries"
   ],
   [
    "Rumillies",
    "Quartier Albert"
   ],
   [
    "Rumillies",
    "Bas Rejet"
   ],
   [
    "Rumillies",
    "Rue Beauregard"
   ],
   [
    "Rumillies",
    "Rue Jean-Baptiste Carnoy"
   ],
   [
    "Rumillies",
    "Chasse à Prévost"
   ],
   [
    "Rumillies",
    "Rue du Corbeau"
   ],
   [
    "Rumillies",
    "Rue du Croquet"
   ],
   [
    "Rumillies",
    "Rue du Druguet"
   ],
   [
    "Rumillies",
    "Rue Alphonse Dufour"
   ],
   [
    "Rumillies",
    "Rue de la Ferme de Breuze"
   ],
   [
    "Rumillies",
    "Chaussée de Frasnes"
   ],
   [
    "Rumillies",
    "Rue Hotelhoge"
   ],
   [
    "Rumillies",
    "Rue de la Liberté"
   ],
   [
    "Rumillies",
    "Rue Monseigneur Dechamps"
   ],
   [
    "Rumillies",
    "Rue Nouvelle"
   ],
   [
    "Rumillies",
    "Rue Pont Arrosoir"
   ],
   [
    "Rumillies",
    "Rue des Remparts"
   ],
   [
    "Rumillies",
    "Chaussée de Renaix (numéros impairs)"
   ],
   [
    "Rumillies",
    "Chemin Royal"
   ],
   [
    "Rumillies",
    "Rue de la Solitude"
   ],
   [
    "Rumillies",
    "Rue des Templiers"
   ],
   [
    "Thimougies",
    "Rue de la Ferme du Préau"
   ],
   [
    "Thimougies",
    "Chaussée de Frasnes"
   ],
   [
    "Thimougies",
    "Rue Le Bas"
   ],
   [
    "Thimougies",
    "Rue Le Haut"
   ],
   [
    "Thimougies",
    "Rue de Melles"
   ],
   [
    "Thimougies",
    "Ruelle des Prés"
   ],
   [
    "Thimougies",
    "Rue Marie Renard"
   ],
   [
    "Thimougies",
    "Rue Rigaux"
   ],
   [
    "Thimougies",
    "Rue Saucelle"
   ],
   [
    "Thimougies",
    "Place de Thimougies"
   ],
   [
    "Thimougies",
    "Rue du Trieu"
   ],
   [
    "Warchin",
    "Vieux Chemin d'Ath (après le pont de l'autoroute = Zone 6 / avant le pont = Zone 3)"
   ],
   [
    "Warchin",
    "Rue Arthur Desénépart"
   ]
  ],
  "communes": [
   "Béclers",
   "Havinnes",
   "Melles",
   "Mont-Saint-Aubert",
   "Mourcourt",
   "Quartes",
   "Rumillies",
   "Thimougies",
   "Warchin"
  ],
  "cal": {
   "2026": {
    "pmc": [
     "05/01",
     "19/01",
     "02/02",
     "16/02",
     "02/03",
     "16/03",
     "30/03",
     "13/04",
     "27/04",
     "11/05",
     "30/05",
     "08/06",
     "22/06",
     "06/07",
     "20/07",
     "03/08",
     "17/08",
     "31/08",
     "14/09",
     "28/09",
     "12/10",
     "26/10",
     "09/11",
     "23/11",
     "07/12",
     "21/12"
    ],
    "cart": [
     "26/01",
     "23/02",
     "23/03",
     "20/04",
     "18/05",
     "15/06",
     "13/07",
     "10/08",
     "07/09",
     "05/10",
     "02/11",
     "30/11",
     "28/12"
    ]
   },
   "2027": {
    "pmc": [
     "04/01",
     "18/01",
     "01/02",
     "15/02",
     "01/03",
     "15/03",
     "03/04",
     "12/04",
     "26/04",
     "10/05",
     "24/05",
     "07/06",
     "21/06",
     "05/07",
     "19/07",
     "02/08",
     "16/08",
     "30/08",
     "13/09",
     "27/09",
     "11/10",
     "25/10",
     "08/11",
     "22/11",
     "06/12",
     "20/12"
    ],
    "cart": [
     "25/01",
     "22/02",
     "22/03",
     "19/04",
     "22/05",
     "14/06",
     "12/07",
     "09/08",
     "06/09",
     "04/10",
     "06/11",
     "29/11",
     "27/12"
    ]
   }
  }
 },
 "7": {
  "nom": "Zone 7",
  "c": "#6FB7DE",
  "rues": [
   "Rue Abbé Nestor Frère",
   "Place Louise de Bettignies",
   "Rue de la Borgnette",
   "Rue Charles Breusegem",
   "Clos de Courcelles",
   "Chaussée de Courtrai",
   "Clos de Flequières",
   "Rue de Flequières",
   "Place de Froyennes",
   "Rue du Grand Carex",
   "Rue de la Grande Couture",
   "Rue de l'Innovation",
   "Chaussée de Lannoy (jusqu'au n° 115)",
   "Allée de la Liberté",
   "Rue de Maire",
   "Rue Louis Masqueliers",
   "Clos des Mésanges",
   "Résidence des Mottes",
   "Rue des Mottes",
   "Rue du Moulin",
   "Chemin des Nonnettes",
   "Rue du Progrès",
   "Clos de la Ragotière",
   "Rue des Réfractaires Froyennois",
   "Clos du Rieu de Maire",
   "Rue Taverne de Maire",
   "Chemin Willems",
   "Avenue Ysembart",
   "Rue de l'Alêne d'Or",
   "Vieux Chemin de Blandain",
   "Rue des Cailloux",
   "Rue Champ Courtin",
   "Rue du Charron",
   "Sentier de la Citadelle",
   "Rue des Couvreurs",
   "Rue des Digitales",
   "Trieu Duhem",
   "Rue Alfred Fontaine",
   "Rue Jacob",
   "Rue Latérale",
   "Chaussée de Lille (numéros impairs)",
   "Place de Marquain",
   "Rue des Pensées",
   "Rue Prayelle",
   "Rue Quenellet",
   "Rue des Rieux",
   "Rue du Serpolet",
   "Rue de l'Ancienne Potence",
   "Rue du Bois des Hospices",
   "Chemin de Bouvines",
   "Résidence Christine",
   "Rue de l'Eglise Sainte-Agathe",
   "Rue de la Fontaine d'Arnouville",
   "Rue Gaston Horlait",
   "Chaussée de Lille (numéros impairs)",
   "Chemin de la Marlière",
   "Rue du Mont des Carliers",
   "Allée des Patriotes",
   "Rue des Sablières",
   "Rue de la Terre à Briques",
   "Vieux Chemin de Lille",
   "Chemin Willems",
   "Avenue Beau Séjour",
   "Rue de la Borgnette",
   "Résidence Marcel Carbonnelle",
   "Rue du Casino",
   "Quai Donat Casterman",
   "Rue de l'Escalette",
   "Rue Lefebvre-Caters",
   "Chaussée de Lille (numéros impairs)",
   "Avenue de Maire",
   "Rivage du Maire",
   "Avenue Minjean",
   "Rue des Mouettes",
   "Rue Moulin du Diable",
   "Rue Pasquier Grenier",
   "Avenue des Peupliers",
   "Chemin des Peupliers",
   "Résidence des Peupliers",
   "Chaussée du Pont Royal",
   "Chemin de la Ramée",
   "Chaussée de Roubaix",
   "Rue du Vert Bocage",
   "Avenue du Vert Bois",
   "Rue du Vieux Colombier",
   "Vieux Chemin de Willems",
   "Chemin 89"
  ],
  "ruesC": [
   [
    "Froyennes",
    "Rue Abbé Nestor Frère"
   ],
   [
    "Froyennes",
    "Place Louise de Bettignies"
   ],
   [
    "Froyennes",
    "Rue de la Borgnette"
   ],
   [
    "Froyennes",
    "Rue Charles Breusegem"
   ],
   [
    "Froyennes",
    "Clos de Courcelles"
   ],
   [
    "Froyennes",
    "Chaussée de Courtrai"
   ],
   [
    "Froyennes",
    "Clos de Flequières"
   ],
   [
    "Froyennes",
    "Rue de Flequières"
   ],
   [
    "Froyennes",
    "Place de Froyennes"
   ],
   [
    "Froyennes",
    "Rue du Grand Carex"
   ],
   [
    "Froyennes",
    "Rue de la Grande Couture"
   ],
   [
    "Froyennes",
    "Rue de l'Innovation"
   ],
   [
    "Froyennes",
    "Chaussée de Lannoy (jusqu'au n° 115)"
   ],
   [
    "Froyennes",
    "Allée de la Liberté"
   ],
   [
    "Froyennes",
    "Rue de Maire"
   ],
   [
    "Froyennes",
    "Rue Louis Masqueliers"
   ],
   [
    "Froyennes",
    "Clos des Mésanges"
   ],
   [
    "Froyennes",
    "Résidence des Mottes"
   ],
   [
    "Froyennes",
    "Rue des Mottes"
   ],
   [
    "Froyennes",
    "Rue du Moulin"
   ],
   [
    "Froyennes",
    "Chemin des Nonnettes"
   ],
   [
    "Froyennes",
    "Rue du Progrès"
   ],
   [
    "Froyennes",
    "Clos de la Ragotière"
   ],
   [
    "Froyennes",
    "Rue des Réfractaires Froyennois"
   ],
   [
    "Froyennes",
    "Clos du Rieu de Maire"
   ],
   [
    "Froyennes",
    "Rue Taverne de Maire"
   ],
   [
    "Froyennes",
    "Chemin Willems"
   ],
   [
    "Froyennes",
    "Avenue Ysembart"
   ],
   [
    "Marquain",
    "Rue de l'Alêne d'Or"
   ],
   [
    "Marquain",
    "Vieux Chemin de Blandain"
   ],
   [
    "Marquain",
    "Rue des Cailloux"
   ],
   [
    "Marquain",
    "Rue Champ Courtin"
   ],
   [
    "Marquain",
    "Rue du Charron"
   ],
   [
    "Marquain",
    "Sentier de la Citadelle"
   ],
   [
    "Marquain",
    "Rue des Couvreurs"
   ],
   [
    "Marquain",
    "Rue des Digitales"
   ],
   [
    "Marquain",
    "Trieu Duhem"
   ],
   [
    "Marquain",
    "Rue Alfred Fontaine"
   ],
   [
    "Marquain",
    "Rue Jacob"
   ],
   [
    "Marquain",
    "Rue Latérale"
   ],
   [
    "Marquain",
    "Chaussée de Lille (numéros impairs)"
   ],
   [
    "Marquain",
    "Place de Marquain"
   ],
   [
    "Marquain",
    "Rue des Pensées"
   ],
   [
    "Marquain",
    "Rue Prayelle"
   ],
   [
    "Marquain",
    "Rue Quenellet"
   ],
   [
    "Marquain",
    "Rue des Rieux"
   ],
   [
    "Marquain",
    "Rue du Serpolet"
   ],
   [
    "Orcq",
    "Rue de l'Ancienne Potence"
   ],
   [
    "Orcq",
    "Rue du Bois des Hospices"
   ],
   [
    "Orcq",
    "Chemin de Bouvines"
   ],
   [
    "Orcq",
    "Résidence Christine"
   ],
   [
    "Orcq",
    "Rue de l'Eglise Sainte-Agathe"
   ],
   [
    "Orcq",
    "Rue de la Fontaine d'Arnouville"
   ],
   [
    "Orcq",
    "Rue Gaston Horlait"
   ],
   [
    "Orcq",
    "Chaussée de Lille (numéros impairs)"
   ],
   [
    "Orcq",
    "Chemin de la Marlière"
   ],
   [
    "Orcq",
    "Rue du Mont des Carliers"
   ],
   [
    "Orcq",
    "Allée des Patriotes"
   ],
   [
    "Orcq",
    "Rue des Sablières"
   ],
   [
    "Orcq",
    "Rue de la Terre à Briques"
   ],
   [
    "Orcq",
    "Vieux Chemin de Lille"
   ],
   [
    "Orcq",
    "Chemin Willems"
   ],
   [
    "Tournai",
    "Avenue Beau Séjour"
   ],
   [
    "Tournai",
    "Rue de la Borgnette"
   ],
   [
    "Tournai",
    "Résidence Marcel Carbonnelle"
   ],
   [
    "Tournai",
    "Rue du Casino"
   ],
   [
    "Tournai",
    "Quai Donat Casterman"
   ],
   [
    "Tournai",
    "Rue de l'Escalette"
   ],
   [
    "Tournai",
    "Rue Lefebvre-Caters"
   ],
   [
    "Tournai",
    "Chaussée de Lille (numéros impairs)"
   ],
   [
    "Tournai",
    "Avenue de Maire"
   ],
   [
    "Tournai",
    "Rivage du Maire"
   ],
   [
    "Tournai",
    "Avenue Minjean"
   ],
   [
    "Tournai",
    "Rue des Mouettes"
   ],
   [
    "Tournai",
    "Rue Moulin du Diable"
   ],
   [
    "Tournai",
    "Rue Pasquier Grenier"
   ],
   [
    "Tournai",
    "Avenue des Peupliers"
   ],
   [
    "Tournai",
    "Chemin des Peupliers"
   ],
   [
    "Tournai",
    "Résidence des Peupliers"
   ],
   [
    "Tournai",
    "Chaussée du Pont Royal"
   ],
   [
    "Tournai",
    "Chemin de la Ramée"
   ],
   [
    "Tournai",
    "Chaussée de Roubaix"
   ],
   [
    "Tournai",
    "Rue du Vert Bocage"
   ],
   [
    "Tournai",
    "Avenue du Vert Bois"
   ],
   [
    "Tournai",
    "Rue du Vieux Colombier"
   ],
   [
    "Tournai",
    "Vieux Chemin de Willems"
   ],
   [
    "Tournai",
    "Chemin 89"
   ]
  ],
  "communes": [
   "Froyennes",
   "Marquain",
   "Orcq",
   "Tournai"
  ],
  "cal": {
   "2026": {
    "pmc": [
     "02/01",
     "16/01",
     "30/01",
     "13/02",
     "27/02",
     "13/03",
     "27/03",
     "10/04",
     "24/04",
     "08/05",
     "22/05",
     "05/06",
     "19/06",
     "03/07",
     "17/07",
     "31/07",
     "14/08",
     "28/08",
     "11/09",
     "25/09",
     "09/10",
     "23/10",
     "06/11",
     "20/11",
     "04/12",
     "18/12"
    ],
    "cart": [
     "27/01",
     "24/02",
     "24/03",
     "21/04",
     "19/05",
     "16/06",
     "14/07",
     "11/08",
     "08/09",
     "06/10",
     "03/11",
     "01/12",
     "29/12"
    ]
   },
   "2027": {
    "pmc": [
     "02/01",
     "15/01",
     "29/01",
     "12/02",
     "26/02",
     "12/03",
     "26/03",
     "09/04",
     "23/04",
     "07/05",
     "21/05",
     "04/06",
     "18/06",
     "02/07",
     "16/07",
     "30/07",
     "13/08",
     "27/08",
     "10/09",
     "24/09",
     "08/10",
     "22/10",
     "05/11",
     "19/11",
     "03/12",
     "17/12",
     "31/12"
    ],
    "cart": [
     "26/01",
     "23/02",
     "23/03",
     "20/04",
     "18/05",
     "15/06",
     "13/07",
     "10/08",
     "07/09",
     "05/10",
     "02/11",
     "30/11",
     "28/12"
    ]
   }
  }
 },
 "8": {
  "nom": "Zone 8",
  "c": "#8E7CC3",
  "rues": [
   "Rue des Anciens Combattants",
   "Chaussée de la Blanche",
   "Place de Blandain",
   "Chemin des Bleuets",
   "Chemin des Boutons d'Or",
   "Rue des Chartreux",
   "Hameau du Cocriamont",
   "Rue Colette",
   "Rue René Delrue",
   "Rue des Déportés de Blandain",
   "Rue Edmond Dewulf",
   "Trieu Dorenet",
   "Rue de l'Eglise Saint-Eleuthère",
   "Rue du Fossier",
   "Hameau du Fourcroix",
   "Place de la Gare",
   "Hameau des Grands Empires",
   "Hameau d'Honnevain",
   "Hameau du Houilly",
   "Hameau du Ruage",
   "Rue Alexandre Joveneau",
   "Chaussée de Lille",
   "Hameau du Marais",
   "Hameau du Mazurel",
   "Hameau Molinel",
   "Rue Emile Montignies",
   "Rue du Moulin de Calonne",
   "Rue Neuve",
   "Hameau des Petits Empires",
   "Rue du Poteau",
   "Hameau des Quenoque",
   "Rue des Réfractaires",
   "Rue Edmond Richard",
   "Rue Oscar Roger",
   "Chaussée de Roubaix",
   "Allée Saint-Eleuthère",
   "Rue de la Souvenance",
   "Route du Tabac",
   "Hameau du Touquet",
   "Rue du Touquet",
   "Hameau de Tréquière",
   "Rue du Vétérinaire Toulet",
   "Rue Marcel Baudry",
   "Bosquet de L'Welle",
   "Rue Paul Clerbaux",
   "Rue des Combattants de Froyennes",
   "Rue des Déportés de Froyennes",
   "Chaussée de Lannoy (à partir du n° 116)",
   "Rue Roger Lejeune",
   "Drève du Marais",
   "Rue du Marais",
   "Rue du Mont-Garni",
   "Chemin Royer",
   "Clos de la Warwanne",
   "Chemin de Blandain",
   "Route de Blandain",
   "Rue du Chevet",
   "Place d'Hertain",
   "Chaussée de Lille",
   "Rue Monty",
   "Rue d'Allain",
   "Carrière d'Antour",
   "Rue de Bailleul",
   "Clos Belle Rive",
   "Clos Bon Air",
   "Rue Norbert Bouzin",
   "Rue Gilles de Chin",
   "Rue d'Esquelmes",
   "Rue de Froyennes",
   "Clos de la Grande Calandre",
   "Rue Hurette",
   "Rue de la Libération",
   "Rue du Mouquet",
   "Avenue de Picardie",
   "Rue du Pont Bolus",
   "Rue des Prairies",
   "Place de Ramegnies-Chin",
   "Rue de Templeuve",
   "Chaussée de Tournai",
   "Rivage des Vanneaux",
   "Rue de Wattrelos",
   "Couture Bernard",
   "Rue Justin Bruyenne",
   "Rue Cahos",
   "Rue Cazeau",
   "Rue Chauny",
   "Rue des Combattants de Templeuve",
   "Rue Cornet",
   "Rue Crombrue",
   "Rue Crouzet",
   "Rue Camille Dépinoy",
   "Cour des Dîmes",
   "Rue Dorée",
   "Rue de l'Eglise Saint-Etienne",
   "Rue Esparqueaux",
   "Rue Estafflers",
   "Rue Faluzeau",
   "Rue Formanoir",
   "Rue Forzeau",
   "Rue du Géant Atlas",
   "Rue Haute",
   "Rue Hulans",
   "Rue de Lannoy",
   "Rue du Long Mousseau",
   "Chemin Marchand",
   "Rue Emmanuel Martin",
   "Rue de Nechin",
   "Chemin Neuf",
   "Rue Pierre Oorreel",
   "Pavillon Adolphe Parent",
   "Rue aux Pois",
   "Rue de Ricarmé",
   "Rue de Roubaix",
   "Rue Rumez",
   "Rue Sergent Lefebvre",
   "Rue Jules Schelstraete",
   "Rue de Tournai",
   "Rue du Trieu du Pape",
   "Rue Trieu Ewil",
   "Trieu de Wazon"
  ],
  "ruesC": [
   [
    "Blandain",
    "Rue des Anciens Combattants"
   ],
   [
    "Blandain",
    "Chaussée de la Blanche"
   ],
   [
    "Blandain",
    "Place de Blandain"
   ],
   [
    "Blandain",
    "Chemin des Bleuets"
   ],
   [
    "Blandain",
    "Chemin des Boutons d'Or"
   ],
   [
    "Blandain",
    "Rue des Chartreux"
   ],
   [
    "Blandain",
    "Hameau du Cocriamont"
   ],
   [
    "Blandain",
    "Rue Colette"
   ],
   [
    "Blandain",
    "Rue René Delrue"
   ],
   [
    "Blandain",
    "Rue des Déportés de Blandain"
   ],
   [
    "Blandain",
    "Rue Edmond Dewulf"
   ],
   [
    "Blandain",
    "Trieu Dorenet"
   ],
   [
    "Blandain",
    "Rue de l'Eglise Saint-Eleuthère"
   ],
   [
    "Blandain",
    "Rue du Fossier"
   ],
   [
    "Blandain",
    "Hameau du Fourcroix"
   ],
   [
    "Blandain",
    "Place de la Gare"
   ],
   [
    "Blandain",
    "Hameau des Grands Empires"
   ],
   [
    "Blandain",
    "Hameau d'Honnevain"
   ],
   [
    "Blandain",
    "Hameau du Houilly"
   ],
   [
    "Blandain",
    "Hameau du Ruage"
   ],
   [
    "Blandain",
    "Rue Alexandre Joveneau"
   ],
   [
    "Blandain",
    "Chaussée de Lille"
   ],
   [
    "Blandain",
    "Hameau du Marais"
   ],
   [
    "Blandain",
    "Hameau du Mazurel"
   ],
   [
    "Blandain",
    "Hameau Molinel"
   ],
   [
    "Blandain",
    "Rue Emile Montignies"
   ],
   [
    "Blandain",
    "Rue du Moulin de Calonne"
   ],
   [
    "Blandain",
    "Rue Neuve"
   ],
   [
    "Blandain",
    "Hameau des Petits Empires"
   ],
   [
    "Blandain",
    "Rue du Poteau"
   ],
   [
    "Blandain",
    "Hameau des Quenoque"
   ],
   [
    "Blandain",
    "Rue des Réfractaires"
   ],
   [
    "Blandain",
    "Rue Edmond Richard"
   ],
   [
    "Blandain",
    "Rue Oscar Roger"
   ],
   [
    "Blandain",
    "Chaussée de Roubaix"
   ],
   [
    "Blandain",
    "Allée Saint-Eleuthère"
   ],
   [
    "Blandain",
    "Rue de la Souvenance"
   ],
   [
    "Blandain",
    "Route du Tabac"
   ],
   [
    "Blandain",
    "Hameau du Touquet"
   ],
   [
    "Blandain",
    "Rue du Touquet"
   ],
   [
    "Blandain",
    "Hameau de Tréquière"
   ],
   [
    "Blandain",
    "Rue du Vétérinaire Toulet"
   ],
   [
    "Froyennes",
    "Rue Marcel Baudry"
   ],
   [
    "Froyennes",
    "Bosquet de L'Welle"
   ],
   [
    "Froyennes",
    "Rue Paul Clerbaux"
   ],
   [
    "Froyennes",
    "Rue des Combattants de Froyennes"
   ],
   [
    "Froyennes",
    "Rue des Déportés de Froyennes"
   ],
   [
    "Froyennes",
    "Chaussée de Lannoy (à partir du n° 116)"
   ],
   [
    "Froyennes",
    "Rue Roger Lejeune"
   ],
   [
    "Froyennes",
    "Drève du Marais"
   ],
   [
    "Froyennes",
    "Rue du Marais"
   ],
   [
    "Froyennes",
    "Rue du Mont-Garni"
   ],
   [
    "Froyennes",
    "Chemin Royer"
   ],
   [
    "Froyennes",
    "Clos de la Warwanne"
   ],
   [
    "Hertain",
    "Chemin de Blandain"
   ],
   [
    "Hertain",
    "Route de Blandain"
   ],
   [
    "Hertain",
    "Rue du Chevet"
   ],
   [
    "Hertain",
    "Place d'Hertain"
   ],
   [
    "Hertain",
    "Chaussée de Lille"
   ],
   [
    "Hertain",
    "Rue Monty"
   ],
   [
    "Ramegnies-Chin",
    "Rue d'Allain"
   ],
   [
    "Ramegnies-Chin",
    "Carrière d'Antour"
   ],
   [
    "Ramegnies-Chin",
    "Rue de Bailleul"
   ],
   [
    "Ramegnies-Chin",
    "Clos Belle Rive"
   ],
   [
    "Ramegnies-Chin",
    "Clos Bon Air"
   ],
   [
    "Ramegnies-Chin",
    "Rue Norbert Bouzin"
   ],
   [
    "Ramegnies-Chin",
    "Rue Gilles de Chin"
   ],
   [
    "Ramegnies-Chin",
    "Rue d'Esquelmes"
   ],
   [
    "Ramegnies-Chin",
    "Rue de Froyennes"
   ],
   [
    "Ramegnies-Chin",
    "Clos de la Grande Calandre"
   ],
   [
    "Ramegnies-Chin",
    "Rue Hurette"
   ],
   [
    "Ramegnies-Chin",
    "Rue de la Libération"
   ],
   [
    "Ramegnies-Chin",
    "Rue du Mouquet"
   ],
   [
    "Ramegnies-Chin",
    "Avenue de Picardie"
   ],
   [
    "Ramegnies-Chin",
    "Rue du Pont Bolus"
   ],
   [
    "Ramegnies-Chin",
    "Rue des Prairies"
   ],
   [
    "Ramegnies-Chin",
    "Place de Ramegnies-Chin"
   ],
   [
    "Ramegnies-Chin",
    "Rue de Templeuve"
   ],
   [
    "Ramegnies-Chin",
    "Chaussée de Tournai"
   ],
   [
    "Ramegnies-Chin",
    "Rivage des Vanneaux"
   ],
   [
    "Ramegnies-Chin",
    "Rue de Wattrelos"
   ],
   [
    "Templeuve",
    "Couture Bernard"
   ],
   [
    "Templeuve",
    "Rue Justin Bruyenne"
   ],
   [
    "Templeuve",
    "Rue Cahos"
   ],
   [
    "Templeuve",
    "Rue Cazeau"
   ],
   [
    "Templeuve",
    "Rue Chauny"
   ],
   [
    "Templeuve",
    "Rue des Combattants de Templeuve"
   ],
   [
    "Templeuve",
    "Rue Cornet"
   ],
   [
    "Templeuve",
    "Rue Crombrue"
   ],
   [
    "Templeuve",
    "Rue Crouzet"
   ],
   [
    "Templeuve",
    "Rue Camille Dépinoy"
   ],
   [
    "Templeuve",
    "Cour des Dîmes"
   ],
   [
    "Templeuve",
    "Rue Dorée"
   ],
   [
    "Templeuve",
    "Rue de l'Eglise Saint-Etienne"
   ],
   [
    "Templeuve",
    "Rue Esparqueaux"
   ],
   [
    "Templeuve",
    "Rue Estafflers"
   ],
   [
    "Templeuve",
    "Rue Faluzeau"
   ],
   [
    "Templeuve",
    "Rue Formanoir"
   ],
   [
    "Templeuve",
    "Rue Forzeau"
   ],
   [
    "Templeuve",
    "Rue du Géant Atlas"
   ],
   [
    "Templeuve",
    "Rue Haute"
   ],
   [
    "Templeuve",
    "Rue Hulans"
   ],
   [
    "Templeuve",
    "Rue de Lannoy"
   ],
   [
    "Templeuve",
    "Rue du Long Mousseau"
   ],
   [
    "Templeuve",
    "Chemin Marchand"
   ],
   [
    "Templeuve",
    "Rue Emmanuel Martin"
   ],
   [
    "Templeuve",
    "Rue de Nechin"
   ],
   [
    "Templeuve",
    "Chemin Neuf"
   ],
   [
    "Templeuve",
    "Rue Pierre Oorreel"
   ],
   [
    "Templeuve",
    "Pavillon Adolphe Parent"
   ],
   [
    "Templeuve",
    "Rue aux Pois"
   ],
   [
    "Templeuve",
    "Rue de Ricarmé"
   ],
   [
    "Templeuve",
    "Rue de Roubaix"
   ],
   [
    "Templeuve",
    "Rue Rumez"
   ],
   [
    "Templeuve",
    "Rue Sergent Lefebvre"
   ],
   [
    "Templeuve",
    "Rue Jules Schelstraete"
   ],
   [
    "Templeuve",
    "Rue de Tournai"
   ],
   [
    "Templeuve",
    "Rue du Trieu du Pape"
   ],
   [
    "Templeuve",
    "Rue Trieu Ewil"
   ],
   [
    "Templeuve",
    "Trieu de Wazon"
   ]
  ],
  "communes": [
   "Blandain",
   "Froyennes",
   "Hertain",
   "Ramegnies-Chin",
   "Templeuve"
  ],
  "cal": {
   "2026": {
    "pmc": [
     "08/01",
     "22/01",
     "05/02",
     "19/02",
     "05/03",
     "19/03",
     "02/04",
     "16/04",
     "30/04",
     "16/05",
     "28/05",
     "11/06",
     "25/06",
     "09/07",
     "23/07",
     "06/08",
     "20/08",
     "03/09",
     "17/09",
     "01/10",
     "15/10",
     "29/10",
     "12/11",
     "26/11",
     "10/12",
     "24/12"
    ],
    "cart": [
     "28/01",
     "25/02",
     "25/03",
     "22/04",
     "20/05",
     "17/06",
     "15/07",
     "12/08",
     "09/09",
     "07/10",
     "04/11",
     "02/12",
     "30/12"
    ]
   },
   "2027": {
    "pmc": [
     "07/01",
     "21/01",
     "04/02",
     "18/02",
     "04/03",
     "18/03",
     "01/04",
     "15/04",
     "29/04",
     "13/05",
     "27/05",
     "10/06",
     "24/06",
     "08/07",
     "22/07",
     "05/08",
     "19/08",
     "02/09",
     "16/09",
     "30/09",
     "14/10",
     "28/10",
     "13/11",
     "25/11",
     "09/12",
     "23/12"
    ],
    "cart": [
     "27/01",
     "24/02",
     "24/03",
     "21/04",
     "19/05",
     "16/06",
     "14/07",
     "11/08",
     "08/09",
     "06/10",
     "03/11",
     "01/12",
     "29/12"
    ]
   }
  }
 },
 "9": {
  "nom": "Zone 9",
  "c": "#8BC34A",
  "rues": [
   "Rue de l'Abbaye des Chartreux",
   "Rue de Calonne",
   "Rue Louis Chevalier",
   "Rue du Coulant d'Eau",
   "Rue Carlos Gallaix (2 sites)",
   "Chemin de Halage",
   "Rue Henry Lacoste",
   "Voie des Morts",
   "Rue de la Roque du Cornet",
   "Rue de la Roque-Crépin",
   "Drève Rouge",
   "Chaussée de Saint-Amand",
   "Drève Saint-Nicolas",
   "Drève de Thorn",
   "Le Thorieu",
   "Résidence du Vert Mont",
   "Rue Maurice Brébart",
   "Rue du Château",
   "Rue du Colonel Dettmer",
   "Chaussée de Douai",
   "Rue de l'Eglise Saint-Amand",
   "Rue de la Ferme de Beauregard",
   "Rue de la Forge",
   "Rue du Hameau de Barges",
   "Rue de Longuesault",
   "Chemin de Montaraine",
   "Rue des Pères",
   "Chaussée Romaine",
   "Sentier de Taintignies",
   "Rue du Vert Galant",
   "Rue de Willemeau",
   "Rue de Wisempierre",
   "Bas Chemin",
   "Chemin du Bois de Mourdry",
   "Rue Bruenne",
   "Rue Cheminée",
   "Rue Cornuhaut",
   "Chemin de Cysoing",
   "Place d'Esplechin",
   "Voie de l'Eteule",
   "Route de Lamain",
   "Rue Longue",
   "Rue Maraiche",
   "Rue Marlière",
   "Rue du Pont d'Eau",
   "Rue Quatre Chins",
   "Rue du Curé Rosier",
   "Rue Tranchon",
   "Ruelle des Arondes",
   "Rue Amand Bay",
   "Rue Her Carette",
   "Rue Paul Clerbaux",
   "Rue du Coin",
   "Rue des Combattants de Froidmont",
   "Rue Croix de Pierre",
   "Rue du Curé",
   "Rue Delannay",
   "Rue des Déportés de Froidmont",
   "Chaussée de Douai",
   "Place de Froidmont",
   "Chemin des Gringottes",
   "Rue Georges Moreau",
   "Rue Morel de Tangry",
   "Chemin de Mortagne",
   "Chemin de la Pannerie",
   "Rue du Petit Hollande",
   "Rue du Pont Vert",
   "Chemin de Rumes",
   "Ruelle Saint-Eloi",
   "Rue de la Source",
   "Rue de la Station",
   "Rue des Tanneurs",
   "Rue de Créplaine",
   "Rue Grande Barre",
   "Résidence Grande Barre",
   "Rue Haudion",
   "Rue Jambe de Bois",
   "Rue René Lefebvre",
   "Chemin de Marquain",
   "Rue Abbé Masurelle",
   "Résidence Ministre R. Lefebvre",
   "Rue des Morts",
   "Rue Petite Barre",
   "Rue Louis Pion",
   "Rue des Prés",
   "Chemin de la Bataille de Bouvines",
   "Chemin de Froidmanteau",
   "Chemin de Lamain",
   "Voie de Lamain",
   "Chaussée de Lille (numéros pairs)",
   "Chemin de la Pannerie",
   "Chemin des Vallées",
   "Chemin de Bouvignes",
   "Rue de la Chapelle",
   "Rue Victor Crombez",
   "Chemin Landaise",
   "Résidence Charles Lelubre",
   "Rés. Ch. Lelubre Allée 1",
   "Rés. Ch. Lelubre Allée 2",
   "Rés. Ch. Lelubre Allée 3",
   "Chaussée de Lille (numéros pairs)",
   "Chemin Vert",
   "Rue Ferdinand Desmons",
   "Rue Colonel Dettmer",
   "Rue Dubus",
   "Rue du Hameau de Barges",
   "Paradis des Chevaux",
   "Rue du Pont-à-Rieu",
   "Place de Saint-Maur",
   "Rue de Warnaffe",
   "Rue de Wisempierre",
   "Chaussée d'Antoing",
   "Rue Thomas Becket",
   "Place Cabaret Wallon",
   "Rue des Carrières",
   "Sentier de la Cloche",
   "Rue des Collets Rouges",
   "Rue Jean Cousin",
   "Rue Crespel",
   "Chaussée de Douai",
   "Rue Doublet",
   "Rue Romeo Dumoulin",
   "Sentier d'Ere",
   "Sentier du Leu",
   "Chaussée de Lille (numéros pairs)",
   "Rue des Moissons",
   "Chemin du Moulin du Leu",
   "Rue du Moulin Tilleu",
   "Rue Mullier",
   "Rue de la Rés. Pic au Vent",
   "Pic au Vent – Cr. Pierre",
   "Pic au Vent – Girouette",
   "Pic au Vent – Le Buisson",
   "Pic au Vent – Le Moulin",
   "Pic au Vent – Les 9 Bonniers",
   "Rivage du Pontonnier",
   "Rue Adolf Prayez",
   "Chaussée Romaine",
   "Rue Saint-Eloi",
   "Rue du Tir à la Cible",
   "Vieux Chemin de Bouvignes",
   "Vieux Chemin d'Ere",
   "Rue Dr Jean Vlaeminck",
   "Chaussée de Willemeau",
   "Chemin 82",
   "Chemin 85",
   "Rue des Coquelicots",
   "Chaussée de Douai",
   "Rue Dubus",
   "Rue d'Ecosse",
   "Chemin des Gringottes",
   "Rue de la Maladrerie",
   "Rue du Mont-au-Gris",
   "Rue du Moulin à Eau",
   "Chemin de Mortagne",
   "Rue de la Motte Baraffe",
   "Rue du Préau",
   "Rue du Printemps",
   "Rue Sainte-Anne",
   "Rue du Vert Galant",
   "Place de Willemeau"
  ],
  "ruesC": [
   [
    "Chercq",
    "Rue de l'Abbaye des Chartreux"
   ],
   [
    "Chercq",
    "Rue de Calonne"
   ],
   [
    "Chercq",
    "Rue Louis Chevalier"
   ],
   [
    "Chercq",
    "Rue du Coulant d'Eau"
   ],
   [
    "Chercq",
    "Rue Carlos Gallaix (2 sites)"
   ],
   [
    "Chercq",
    "Chemin de Halage"
   ],
   [
    "Chercq",
    "Rue Henry Lacoste"
   ],
   [
    "Chercq",
    "Voie des Morts"
   ],
   [
    "Chercq",
    "Rue de la Roque du Cornet"
   ],
   [
    "Chercq",
    "Rue de la Roque-Crépin"
   ],
   [
    "Chercq",
    "Drève Rouge"
   ],
   [
    "Chercq",
    "Chaussée de Saint-Amand"
   ],
   [
    "Chercq",
    "Drève Saint-Nicolas"
   ],
   [
    "Chercq",
    "Drève de Thorn"
   ],
   [
    "Chercq",
    "Le Thorieu"
   ],
   [
    "Chercq",
    "Résidence du Vert Mont"
   ],
   [
    "Ere",
    "Rue Maurice Brébart"
   ],
   [
    "Ere",
    "Rue du Château"
   ],
   [
    "Ere",
    "Rue du Colonel Dettmer"
   ],
   [
    "Ere",
    "Chaussée de Douai"
   ],
   [
    "Ere",
    "Rue de l'Eglise Saint-Amand"
   ],
   [
    "Ere",
    "Rue de la Ferme de Beauregard"
   ],
   [
    "Ere",
    "Rue de la Forge"
   ],
   [
    "Ere",
    "Rue du Hameau de Barges"
   ],
   [
    "Ere",
    "Rue de Longuesault"
   ],
   [
    "Ere",
    "Chemin de Montaraine"
   ],
   [
    "Ere",
    "Rue des Pères"
   ],
   [
    "Ere",
    "Chaussée Romaine"
   ],
   [
    "Ere",
    "Sentier de Taintignies"
   ],
   [
    "Ere",
    "Rue du Vert Galant"
   ],
   [
    "Ere",
    "Rue de Willemeau"
   ],
   [
    "Ere",
    "Rue de Wisempierre"
   ],
   [
    "Esplechin",
    "Bas Chemin"
   ],
   [
    "Esplechin",
    "Chemin du Bois de Mourdry"
   ],
   [
    "Esplechin",
    "Rue Bruenne"
   ],
   [
    "Esplechin",
    "Rue Cheminée"
   ],
   [
    "Esplechin",
    "Rue Cornuhaut"
   ],
   [
    "Esplechin",
    "Chemin de Cysoing"
   ],
   [
    "Esplechin",
    "Place d'Esplechin"
   ],
   [
    "Esplechin",
    "Voie de l'Eteule"
   ],
   [
    "Esplechin",
    "Route de Lamain"
   ],
   [
    "Esplechin",
    "Rue Longue"
   ],
   [
    "Esplechin",
    "Rue Maraiche"
   ],
   [
    "Esplechin",
    "Rue Marlière"
   ],
   [
    "Esplechin",
    "Rue du Pont d'Eau"
   ],
   [
    "Esplechin",
    "Rue Quatre Chins"
   ],
   [
    "Esplechin",
    "Rue du Curé Rosier"
   ],
   [
    "Esplechin",
    "Rue Tranchon"
   ],
   [
    "Froidmont",
    "Ruelle des Arondes"
   ],
   [
    "Froidmont",
    "Rue Amand Bay"
   ],
   [
    "Froidmont",
    "Rue Her Carette"
   ],
   [
    "Froidmont",
    "Rue Paul Clerbaux"
   ],
   [
    "Froidmont",
    "Rue du Coin"
   ],
   [
    "Froidmont",
    "Rue des Combattants de Froidmont"
   ],
   [
    "Froidmont",
    "Rue Croix de Pierre"
   ],
   [
    "Froidmont",
    "Rue du Curé"
   ],
   [
    "Froidmont",
    "Rue Delannay"
   ],
   [
    "Froidmont",
    "Rue des Déportés de Froidmont"
   ],
   [
    "Froidmont",
    "Chaussée de Douai"
   ],
   [
    "Froidmont",
    "Place de Froidmont"
   ],
   [
    "Froidmont",
    "Chemin des Gringottes"
   ],
   [
    "Froidmont",
    "Rue Georges Moreau"
   ],
   [
    "Froidmont",
    "Rue Morel de Tangry"
   ],
   [
    "Froidmont",
    "Chemin de Mortagne"
   ],
   [
    "Froidmont",
    "Chemin de la Pannerie"
   ],
   [
    "Froidmont",
    "Rue du Petit Hollande"
   ],
   [
    "Froidmont",
    "Rue du Pont Vert"
   ],
   [
    "Froidmont",
    "Chemin de Rumes"
   ],
   [
    "Froidmont",
    "Ruelle Saint-Eloi"
   ],
   [
    "Froidmont",
    "Rue de la Source"
   ],
   [
    "Froidmont",
    "Rue de la Station"
   ],
   [
    "Froidmont",
    "Rue des Tanneurs"
   ],
   [
    "Lamain",
    "Rue de Créplaine"
   ],
   [
    "Lamain",
    "Rue Grande Barre"
   ],
   [
    "Lamain",
    "Résidence Grande Barre"
   ],
   [
    "Lamain",
    "Rue Haudion"
   ],
   [
    "Lamain",
    "Rue Jambe de Bois"
   ],
   [
    "Lamain",
    "Rue René Lefebvre"
   ],
   [
    "Lamain",
    "Chemin de Marquain"
   ],
   [
    "Lamain",
    "Rue Abbé Masurelle"
   ],
   [
    "Lamain",
    "Résidence Ministre R. Lefebvre"
   ],
   [
    "Lamain",
    "Rue des Morts"
   ],
   [
    "Lamain",
    "Rue Petite Barre"
   ],
   [
    "Lamain",
    "Rue Louis Pion"
   ],
   [
    "Lamain",
    "Rue des Prés"
   ],
   [
    "Marquain",
    "Chemin de la Bataille de Bouvines"
   ],
   [
    "Marquain",
    "Chemin de Froidmanteau"
   ],
   [
    "Marquain",
    "Chemin de Lamain"
   ],
   [
    "Marquain",
    "Voie de Lamain"
   ],
   [
    "Marquain",
    "Chaussée de Lille (numéros pairs)"
   ],
   [
    "Marquain",
    "Chemin de la Pannerie"
   ],
   [
    "Marquain",
    "Chemin des Vallées"
   ],
   [
    "Orcq",
    "Chemin de Bouvignes"
   ],
   [
    "Orcq",
    "Rue de la Chapelle"
   ],
   [
    "Orcq",
    "Rue Victor Crombez"
   ],
   [
    "Orcq",
    "Chemin Landaise"
   ],
   [
    "Orcq",
    "Résidence Charles Lelubre"
   ],
   [
    "Orcq",
    "Rés. Ch. Lelubre Allée 1"
   ],
   [
    "Orcq",
    "Rés. Ch. Lelubre Allée 2"
   ],
   [
    "Orcq",
    "Rés. Ch. Lelubre Allée 3"
   ],
   [
    "Orcq",
    "Chaussée de Lille (numéros pairs)"
   ],
   [
    "Orcq",
    "Chemin Vert"
   ],
   [
    "Saint-Maur",
    "Rue Ferdinand Desmons"
   ],
   [
    "Saint-Maur",
    "Rue Colonel Dettmer"
   ],
   [
    "Saint-Maur",
    "Rue Dubus"
   ],
   [
    "Saint-Maur",
    "Rue du Hameau de Barges"
   ],
   [
    "Saint-Maur",
    "Paradis des Chevaux"
   ],
   [
    "Saint-Maur",
    "Rue du Pont-à-Rieu"
   ],
   [
    "Saint-Maur",
    "Place de Saint-Maur"
   ],
   [
    "Saint-Maur",
    "Rue de Warnaffe"
   ],
   [
    "Saint-Maur",
    "Rue de Wisempierre"
   ],
   [
    "Tournai",
    "Chaussée d'Antoing"
   ],
   [
    "Tournai",
    "Rue Thomas Becket"
   ],
   [
    "Tournai",
    "Place Cabaret Wallon"
   ],
   [
    "Tournai",
    "Rue des Carrières"
   ],
   [
    "Tournai",
    "Sentier de la Cloche"
   ],
   [
    "Tournai",
    "Rue des Collets Rouges"
   ],
   [
    "Tournai",
    "Rue Jean Cousin"
   ],
   [
    "Tournai",
    "Rue Crespel"
   ],
   [
    "Tournai",
    "Chaussée de Douai"
   ],
   [
    "Tournai",
    "Rue Doublet"
   ],
   [
    "Tournai",
    "Rue Romeo Dumoulin"
   ],
   [
    "Tournai",
    "Sentier d'Ere"
   ],
   [
    "Tournai",
    "Sentier du Leu"
   ],
   [
    "Tournai",
    "Chaussée de Lille (numéros pairs)"
   ],
   [
    "Tournai",
    "Rue des Moissons"
   ],
   [
    "Tournai",
    "Chemin du Moulin du Leu"
   ],
   [
    "Tournai",
    "Rue du Moulin Tilleu"
   ],
   [
    "Tournai",
    "Rue Mullier"
   ],
   [
    "Tournai",
    "Rue de la Rés. Pic au Vent"
   ],
   [
    "Tournai",
    "Pic au Vent – Cr. Pierre"
   ],
   [
    "Tournai",
    "Pic au Vent – Girouette"
   ],
   [
    "Tournai",
    "Pic au Vent – Le Buisson"
   ],
   [
    "Tournai",
    "Pic au Vent – Le Moulin"
   ],
   [
    "Tournai",
    "Pic au Vent – Les 9 Bonniers"
   ],
   [
    "Tournai",
    "Rivage du Pontonnier"
   ],
   [
    "Tournai",
    "Rue Adolf Prayez"
   ],
   [
    "Tournai",
    "Chaussée Romaine"
   ],
   [
    "Tournai",
    "Rue Saint-Eloi"
   ],
   [
    "Tournai",
    "Rue du Tir à la Cible"
   ],
   [
    "Tournai",
    "Vieux Chemin de Bouvignes"
   ],
   [
    "Tournai",
    "Vieux Chemin d'Ere"
   ],
   [
    "Tournai",
    "Rue Dr Jean Vlaeminck"
   ],
   [
    "Tournai",
    "Chaussée de Willemeau"
   ],
   [
    "Tournai",
    "Chemin 82"
   ],
   [
    "Tournai",
    "Chemin 85"
   ],
   [
    "Willemeau",
    "Rue des Coquelicots"
   ],
   [
    "Willemeau",
    "Chaussée de Douai"
   ],
   [
    "Willemeau",
    "Rue Dubus"
   ],
   [
    "Willemeau",
    "Rue d'Ecosse"
   ],
   [
    "Willemeau",
    "Chemin des Gringottes"
   ],
   [
    "Willemeau",
    "Rue de la Maladrerie"
   ],
   [
    "Willemeau",
    "Rue du Mont-au-Gris"
   ],
   [
    "Willemeau",
    "Rue du Moulin à Eau"
   ],
   [
    "Willemeau",
    "Chemin de Mortagne"
   ],
   [
    "Willemeau",
    "Rue de la Motte Baraffe"
   ],
   [
    "Willemeau",
    "Rue du Préau"
   ],
   [
    "Willemeau",
    "Rue du Printemps"
   ],
   [
    "Willemeau",
    "Rue Sainte-Anne"
   ],
   [
    "Willemeau",
    "Rue du Vert Galant"
   ],
   [
    "Willemeau",
    "Place de Willemeau"
   ]
  ],
  "communes": [
   "Chercq",
   "Ere",
   "Esplechin",
   "Froidmont",
   "Lamain",
   "Marquain",
   "Orcq",
   "Saint-Maur",
   "Tournai",
   "Willemeau"
  ],
  "cal": {
   "2026": {
    "pmc": [
     "08/01",
     "22/01",
     "05/02",
     "19/02",
     "05/03",
     "19/03",
     "02/04",
     "16/04",
     "30/04",
     "16/05",
     "28/05",
     "11/06",
     "25/06",
     "09/07",
     "23/07",
     "06/08",
     "20/08",
     "03/09",
     "17/09",
     "01/10",
     "15/10",
     "29/10",
     "12/11",
     "26/11",
     "10/12",
     "24/12"
    ],
    "cart": [
     "03/01",
     "29/01",
     "26/02",
     "26/03",
     "23/04",
     "21/05",
     "18/06",
     "16/07",
     "13/08",
     "10/09",
     "08/10",
     "05/11",
     "03/12",
     "31/12"
    ]
   },
   "2027": {
    "pmc": [
     "07/01",
     "21/01",
     "04/02",
     "18/02",
     "04/03",
     "18/03",
     "01/04",
     "15/04",
     "29/04",
     "13/05",
     "27/05",
     "10/06",
     "24/06",
     "08/07",
     "22/07",
     "05/08",
     "19/08",
     "02/09",
     "16/09",
     "30/09",
     "14/10",
     "28/10",
     "13/11",
     "25/11",
     "09/12",
     "23/12"
    ],
    "cart": [
     "28/01",
     "25/02",
     "25/03",
     "22/04",
     "20/05",
     "17/06",
     "15/07",
     "12/08",
     "09/09",
     "07/10",
     "04/11",
     "02/12",
     "30/12"
    ]
   }
  }
 },
 "10": {
  "nom": "Zone 10",
  "c": "#F0A585",
  "rues": [
   "Résidence Jules Bary",
   "Résidence Gaston Baudry",
   "Bois de la Haye",
   "Rue du Bois Notre-Dame",
   "Rue Bonneau",
   "Rue du Bras",
   "Rue Chêne à la Besace",
   "Rue des Combattants de Barry",
   "Rue Professeur Delcampe",
   "Rue des Déportés de Barry",
   "Résidence Firmin Detournay",
   "Rue de l'Eglise Saint-Albin",
   "Grand-Route",
   "Rue Hautrieu",
   "Rue de l'Abbé Louis Lezaire",
   "Rue de Maulde",
   "Chaussée de Mons",
   "Rue de l'Abbaye",
   "Rue d'Alleville",
   "Bas Chemin",
   "Chemin de Fer",
   "Rue de Condé",
   "Rue de Graux",
   "Rue Henno",
   "Rue de Liberchies",
   "Chemin du Pont",
   "Chemin du Rail",
   "Rue des Combattants d'Havinnes",
   "Rue Marie-Augustine Leclercq",
   "Rue du Puits",
   "Rue d'Antoing",
   "Rue Bacmegniau",
   "Rue de la Baguette",
   "Rue à la Barre",
   "Rue Béthomée",
   "Rue du Bois",
   "Rue Bourgambray",
   "Rue François Brunin",
   "Rue Canger",
   "Cité Carbonnelle",
   "Rue Crotière",
   "Résidence Joseph Defaux",
   "Rue des Dîmes",
   "Rue de la Fontaine",
   "Rue Four du Clerc",
   "Place de Gaurain",
   "Grand'Route",
   "Rue des Grébillons",
   "Rue Gros Fidèle",
   "Rue d'Havinnes",
   "Cité Jardins",
   "Rue du Jonc",
   "Rue Joncquerelle",
   "Rue de Landrecies",
   "Rue de Ligny",
   "Rue Louvière",
   "Rue Pagnot",
   "Rue Pecquereau",
   "Rue de la Providence",
   "Place de Ramecroix",
   "Rue de Riège",
   "Rue des Rocs",
   "Rue Thieffry",
   "Rue Vélorie",
   "Rue Verte Vallée",
   "Rue Jean-Baptiste Wattiaux",
   "Rue Wiots",
   "Rue Wirie",
   "Rue Altière",
   "Rue de Brigaude",
   "Rue Carondelets",
   "Rue de Caumont",
   "Rue des Couroubles",
   "Rue Deffière",
   "Rue de l'Eglise Saint-Thomas",
   "Rue de Froidmanteau",
   "Rue Grand'Mazure",
   "Rue de la Louche",
   "Rue Mansart",
   "Rue du Maréchal",
   "Place de Maulde",
   "Rue Pédard",
   "Rue des Petits Bois",
   "Rue Sainte-Barbe",
   "Rue du Val de Maulde",
   "Vieille Place",
   "Chaussée de Bruxelles (après le pont de l'autoroute vers Bruxelles = Zone 10 / avant le pont = Zone 3)",
   "Rue des Abliaux",
   "Rue de l'Ange",
   "Le Cours Bel Air",
   "Rue Bonne Rencontre",
   "Rue de la Brasserie",
   "Rue de la Buissonnière",
   "Rue du Canon",
   "Domaine des Charmilles",
   "Rue du Château Gaillard",
   "Rue Cheny",
   "Rue Communale",
   "Rue Alexandre Dapsens",
   "Rue Marcel Degand",
   "Rue de la Dondaine",
   "Rue Echo des Carrières",
   "Rue de l'Eglise Saint-Pierre",
   "Rue de la Grande Mer",
   "Rue des Grinques",
   "Rue du Gros Lot",
   "Rue Michel Holyman",
   "Route Industrielle",
   "Rue de la Lapinière",
   "Rue de la Marcotte",
   "Avenue des Merisiers",
   "Rue du Noir Sac",
   "Rue de la Plume",
   "Rue Saint-Antoine",
   "Rue des Salinques",
   "Rue de la Trondeloire",
   "Vieux Chemin de Mons",
   "Rue des Vignobles",
   "Rue Albert Ier",
   "Rue des Américains",
   "Rue des Anglais",
   "Rue de Barry",
   "Rue de la Bataille de Fontenoy",
   "Rue du Bois Notre-Dame",
   "Rue de Cavin",
   "Rue des Combattants de Vezon",
   "Rue des Déportés de Vezon",
   "Rue de Dixmude",
   "Rue Elisabeth",
   "Rue Maréchal Foch",
   "Rue des Français",
   "Rue des Italiens",
   "Rue Général Leman",
   "Rue des Manœuvres",
   "Impasse de la Muche",
   "Résidence du Plat d'Or",
   "Rue des Prisonniers",
   "Rue du Rosoir",
   "Rue d'Ypres"
  ],
  "ruesC": [
   [
    "Barry",
    "Résidence Jules Bary"
   ],
   [
    "Barry",
    "Résidence Gaston Baudry"
   ],
   [
    "Barry",
    "Bois de la Haye"
   ],
   [
    "Barry",
    "Rue du Bois Notre-Dame"
   ],
   [
    "Barry",
    "Rue Bonneau"
   ],
   [
    "Barry",
    "Rue du Bras"
   ],
   [
    "Barry",
    "Rue Chêne à la Besace"
   ],
   [
    "Barry",
    "Rue des Combattants de Barry"
   ],
   [
    "Barry",
    "Rue Professeur Delcampe"
   ],
   [
    "Barry",
    "Rue des Déportés de Barry"
   ],
   [
    "Barry",
    "Résidence Firmin Detournay"
   ],
   [
    "Barry",
    "Rue de l'Eglise Saint-Albin"
   ],
   [
    "Barry",
    "Grand-Route"
   ],
   [
    "Barry",
    "Rue Hautrieu"
   ],
   [
    "Barry",
    "Rue de l'Abbé Louis Lezaire"
   ],
   [
    "Barry",
    "Rue de Maulde"
   ],
   [
    "Barry",
    "Chaussée de Mons"
   ],
   [
    "Béclers",
    "Rue de l'Abbaye"
   ],
   [
    "Béclers",
    "Rue d'Alleville"
   ],
   [
    "Béclers",
    "Bas Chemin"
   ],
   [
    "Béclers",
    "Chemin de Fer"
   ],
   [
    "Béclers",
    "Rue de Condé"
   ],
   [
    "Béclers",
    "Rue de Graux"
   ],
   [
    "Béclers",
    "Rue Henno"
   ],
   [
    "Béclers",
    "Rue de Liberchies"
   ],
   [
    "Béclers",
    "Chemin du Pont"
   ],
   [
    "Béclers",
    "Chemin du Rail"
   ],
   [
    "Havinnes",
    "Rue des Combattants d'Havinnes"
   ],
   [
    "Havinnes",
    "Rue Marie-Augustine Leclercq"
   ],
   [
    "Havinnes",
    "Rue du Puits"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue d'Antoing"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Bacmegniau"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue de la Baguette"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue à la Barre"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Béthomée"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue du Bois"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Bourgambray"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue François Brunin"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Canger"
   ],
   [
    "Gaurain-Ramecroix",
    "Cité Carbonnelle"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Crotière"
   ],
   [
    "Gaurain-Ramecroix",
    "Résidence Joseph Defaux"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue des Dîmes"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue de la Fontaine"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Four du Clerc"
   ],
   [
    "Gaurain-Ramecroix",
    "Place de Gaurain"
   ],
   [
    "Gaurain-Ramecroix",
    "Grand'Route"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue des Grébillons"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Gros Fidèle"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue d'Havinnes"
   ],
   [
    "Gaurain-Ramecroix",
    "Cité Jardins"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue du Jonc"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Joncquerelle"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue de Landrecies"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue de Ligny"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Louvière"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Pagnot"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Pecquereau"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue de la Providence"
   ],
   [
    "Gaurain-Ramecroix",
    "Place de Ramecroix"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue de Riège"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue des Rocs"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Thieffry"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Vélorie"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Verte Vallée"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Jean-Baptiste Wattiaux"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Wiots"
   ],
   [
    "Gaurain-Ramecroix",
    "Rue Wirie"
   ],
   [
    "Maulde",
    "Rue Altière"
   ],
   [
    "Maulde",
    "Rue de Brigaude"
   ],
   [
    "Maulde",
    "Rue Carondelets"
   ],
   [
    "Maulde",
    "Rue de Caumont"
   ],
   [
    "Maulde",
    "Rue des Couroubles"
   ],
   [
    "Maulde",
    "Rue Deffière"
   ],
   [
    "Maulde",
    "Rue de l'Eglise Saint-Thomas"
   ],
   [
    "Maulde",
    "Rue de Froidmanteau"
   ],
   [
    "Maulde",
    "Rue Grand'Mazure"
   ],
   [
    "Maulde",
    "Rue de la Louche"
   ],
   [
    "Maulde",
    "Rue Mansart"
   ],
   [
    "Maulde",
    "Rue du Maréchal"
   ],
   [
    "Maulde",
    "Place de Maulde"
   ],
   [
    "Maulde",
    "Rue Pédard"
   ],
   [
    "Maulde",
    "Rue des Petits Bois"
   ],
   [
    "Maulde",
    "Rue Sainte-Barbe"
   ],
   [
    "Maulde",
    "Rue du Val de Maulde"
   ],
   [
    "Maulde",
    "Vieille Place"
   ],
   [
    "Tournai",
    "Chaussée de Bruxelles (après le pont de l'autoroute vers Bruxelles = Zone 10 / avant le pont = Zone 3)"
   ],
   [
    "Vaulx",
    "Rue des Abliaux"
   ],
   [
    "Vaulx",
    "Rue de l'Ange"
   ],
   [
    "Vaulx",
    "Le Cours Bel Air"
   ],
   [
    "Vaulx",
    "Rue Bonne Rencontre"
   ],
   [
    "Vaulx",
    "Rue de la Brasserie"
   ],
   [
    "Vaulx",
    "Rue de la Buissonnière"
   ],
   [
    "Vaulx",
    "Rue du Canon"
   ],
   [
    "Vaulx",
    "Domaine des Charmilles"
   ],
   [
    "Vaulx",
    "Rue du Château Gaillard"
   ],
   [
    "Vaulx",
    "Rue Cheny"
   ],
   [
    "Vaulx",
    "Rue Communale"
   ],
   [
    "Vaulx",
    "Rue Alexandre Dapsens"
   ],
   [
    "Vaulx",
    "Rue Marcel Degand"
   ],
   [
    "Vaulx",
    "Rue de la Dondaine"
   ],
   [
    "Vaulx",
    "Rue Echo des Carrières"
   ],
   [
    "Vaulx",
    "Rue de l'Eglise Saint-Pierre"
   ],
   [
    "Vaulx",
    "Rue de la Grande Mer"
   ],
   [
    "Vaulx",
    "Rue des Grinques"
   ],
   [
    "Vaulx",
    "Rue du Gros Lot"
   ],
   [
    "Vaulx",
    "Rue Michel Holyman"
   ],
   [
    "Vaulx",
    "Route Industrielle"
   ],
   [
    "Vaulx",
    "Rue de la Lapinière"
   ],
   [
    "Vaulx",
    "Rue de la Marcotte"
   ],
   [
    "Vaulx",
    "Avenue des Merisiers"
   ],
   [
    "Vaulx",
    "Rue du Noir Sac"
   ],
   [
    "Vaulx",
    "Rue de la Plume"
   ],
   [
    "Vaulx",
    "Rue Saint-Antoine"
   ],
   [
    "Vaulx",
    "Rue des Salinques"
   ],
   [
    "Vaulx",
    "Rue de la Trondeloire"
   ],
   [
    "Vaulx",
    "Vieux Chemin de Mons"
   ],
   [
    "Vaulx",
    "Rue des Vignobles"
   ],
   [
    "Vezon",
    "Rue Albert Ier"
   ],
   [
    "Vezon",
    "Rue des Américains"
   ],
   [
    "Vezon",
    "Rue des Anglais"
   ],
   [
    "Vezon",
    "Rue de Barry"
   ],
   [
    "Vezon",
    "Rue de la Bataille de Fontenoy"
   ],
   [
    "Vezon",
    "Rue du Bois Notre-Dame"
   ],
   [
    "Vezon",
    "Rue de Cavin"
   ],
   [
    "Vezon",
    "Rue des Combattants de Vezon"
   ],
   [
    "Vezon",
    "Rue des Déportés de Vezon"
   ],
   [
    "Vezon",
    "Rue de Dixmude"
   ],
   [
    "Vezon",
    "Rue Elisabeth"
   ],
   [
    "Vezon",
    "Rue Maréchal Foch"
   ],
   [
    "Vezon",
    "Rue des Français"
   ],
   [
    "Vezon",
    "Rue des Italiens"
   ],
   [
    "Vezon",
    "Rue Général Leman"
   ],
   [
    "Vezon",
    "Rue des Manœuvres"
   ],
   [
    "Vezon",
    "Impasse de la Muche"
   ],
   [
    "Vezon",
    "Résidence du Plat d'Or"
   ],
   [
    "Vezon",
    "Rue des Prisonniers"
   ],
   [
    "Vezon",
    "Rue du Rosoir"
   ],
   [
    "Vezon",
    "Rue d'Ypres"
   ]
  ],
  "communes": [
   "Barry",
   "Béclers",
   "Gaurain-Ramecroix",
   "Havinnes",
   "Maulde",
   "Tournai",
   "Vaulx",
   "Vezon"
  ],
  "cal": {
   "2026": {
    "pmc": [
     "03/01",
     "15/01",
     "29/01",
     "12/02",
     "26/02",
     "12/03",
     "26/03",
     "09/04",
     "23/04",
     "07/05",
     "21/05",
     "04/06",
     "18/06",
     "02/07",
     "16/07",
     "30/07",
     "13/08",
     "27/08",
     "10/09",
     "24/09",
     "08/10",
     "22/10",
     "05/11",
     "19/11",
     "03/12",
     "17/12",
     "31/12"
    ],
    "cart": [
     "08/01",
     "05/02",
     "05/03",
     "02/04",
     "30/04",
     "28/05",
     "25/06",
     "23/07",
     "20/08",
     "17/09",
     "15/10",
     "12/11",
     "10/12"
    ]
   },
   "2027": {
    "pmc": [
     "14/01",
     "28/01",
     "11/02",
     "25/02",
     "11/03",
     "25/03",
     "08/04",
     "22/04",
     "08/05",
     "20/05",
     "03/06",
     "17/06",
     "01/07",
     "15/07",
     "29/07",
     "12/08",
     "26/08",
     "09/09",
     "23/09",
     "07/10",
     "21/10",
     "04/11",
     "18/11",
     "02/12",
     "16/12",
     "30/12"
    ],
    "cart": [
     "07/01",
     "04/02",
     "04/03",
     "01/04",
     "29/04",
     "27/05",
     "24/06",
     "22/07",
     "19/08",
     "16/09",
     "14/10",
     "13/11",
     "09/12"
    ]
   }
  }
 }
};
// Année "courante" : l'année du jour si on a ses données, sinon la dernière disponible
const IPALLE_ANNEES = Object.keys(IPALLE['1'].cal).map(Number).sort();
const IPALLE_ANNEE = (function(){const y=new Date().getFullYear();return IPALLE_ANNEES.includes(y)?y:(y>IPALLE_ANNEES[IPALLE_ANNEES.length-1]?IPALLE_ANNEES[IPALLE_ANNEES.length-1]:IPALLE_ANNEES[0]);})();
// Compatibilité : z.pmc / z.cart = dates de l'année courante
Object.values(IPALLE).forEach(z=>{z.pmc=z.cal[IPALLE_ANNEE].pmc;z.cart=z.cal[IPALLE_ANNEE].cart;});
// Toutes les dates (Date[]) d'une zone, toutes années confondues, triées
function ipDates(z,type){const out=[];for(const y of IPALLE_ANNEES){const c=IPALLE[z].cal[y];if(c)c[type].forEach(s=>out.push(ipDate(s,y)));}return out.sort((a,b)=>a-b);}
// La zone a-t-elle une collecte de ce type (pmc|cart) à cette date ?
function ipHas(z,type,date){const c=IPALLE[z].cal[date.getFullYear()];if(!c)return false;const k=String(date.getDate()).padStart(2,'0')+'/'+String(date.getMonth()+1).padStart(2,'0');return c[type].includes(k);}
function ipNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’`'\-]/g,' ').replace(/œ/g,'oe').replace(/\s+/g,' ').trim();}
function ipDate(str,year){const [d,m]=str.split('/').map(Number);return new Date(year||IPALLE_ANNEE,m-1,d);}
// Recherche une rue ou une commune. Renvoie [{id,commune,rue,note}]
function ipalleChercher(q){
  const n=ipNorm(q); const out=[]; if(n.length<3) return out;
  for(const [id,z] of Object.entries(IPALLE)){
    for(const [c,r] of z.ruesC){ if(ipNorm(r).includes(n)) out.push({id,commune:c,rue:r}); }
    if(z.partiel){ for(const c of z.communes){ if(ipNorm(c).includes(n)) out.push({id,commune:c,rue:null}); } }
  }
  return out;
}

function ipEsc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function ipJours(d,now){const n=Math.round((d-now)/864e5);return n===0?"aujourd'hui":n===1?'demain':'dans '+n+' j';}
// Prochaines dates (>= aujourd'hui) d'une liste "jj/mm"
function ipProchaines(z,type,n){const now=new Date();now.setHours(0,0,0,0);return ipDates(z,type).filter(d=>d>=now).slice(0,n).map(d=>({d}));}
// Fiche complète pour une recherche (rue ou commune) : zone(s) + prochaines collectes
function ipalleFicheHTML(q){
  const res=ipalleChercher(q);
  if(!res.length) return '<div style="color:#C0392B;font-size:13px;padding:8px 0">❌ Rue ou commune introuvable dans le calendrier Ipalle de Tournai</div>';
  const now=new Date();now.setHours(0,0,0,0);
  const byZone={};
  res.forEach(r=>{(byZone[r.id]=byZone[r.id]||[]).push(r);});
  const fmt=d=>d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  const lignes=(titre,ico,id,type)=>{
    const p=ipProchaines(id,type,3);
    return '<div style="margin-top:8px"><div style="font-size:12px;font-weight:800;color:#192438">'+ico+' '+titre+'</div>'+
      (p.length?p.map(x=>'<div style="font-size:13px;padding:2px 0 2px 22px;text-transform:capitalize">'+fmt(x.d)+' <span style="color:#9B8E7A;text-transform:none;font-size:11px">('+ipJours(x.d,now)+')</span></div>').join('')
      :'<div style="font-size:12px;color:#9B8E7A;padding-left:22px">Plus de date connue — calendrier suivant pas encore disponible</div>')+'</div>';
  };
  return Object.keys(byZone).sort((a,b)=>a-b).map(id=>{
    const z=IPALLE[id]; const m=byZone[id];
    const chips=m.slice(0,12).map(r=>'<span style="display:inline-block;background:'+z.c+'22;border:1px solid '+z.c+'88;border-radius:8px;padding:3px 9px;margin:2px 4px 2px 0;font-size:11px;font-weight:600;color:#192438">'+ipEsc(r.rue||('Commune : '+r.commune))+(r.rue?' <span style="color:#9B8E7A;font-weight:500">· '+ipEsc(r.commune)+'</span>':'')+'</span>').join('')+(m.length>12?'<span style="font-size:11px;color:#9B8E7A"> … +'+(m.length-12)+'</span>':'');
    const partiel=z.partiel?'<div style="font-size:11px;color:#B9770E;margin-top:6px">⚠️ Rues non encodées pour les zones 8 à 10 : recherche par commune seulement. Une commune peut avoir plusieurs zones, vérifier la rue sur le calendrier Ipalle.</div>':'';
    return '<div style="border:1.5px solid '+z.c+'66;border-left:6px solid '+z.c+';border-radius:12px;padding:12px 14px;margin-bottom:10px;background:#fff">'+
      '<div style="font-size:15px;font-weight:800;color:#192438">'+z.nom+'</div><div style="margin-top:6px">'+chips+'</div>'+partiel+
      lignes('PMC','🟢',id,'pmc')+lignes('Papiers-cartons','🟤',id,'cart')+'</div>';
  }).join('');
}

// ── VÉRIFICATION D'UN CONSTAT : collectes autour d'une date, pour une rue et un type ──
// Formulaire partagé (agent + pool). Un seul formulaire par page (ids ipv*).
function ipalleVerifFormHTML(){
  const st='width:100%;box-sizing:border-box;padding:11px 12px;border:1.5px solid #D9D2C3;border-radius:10px;font-size:15px;background:#fff;margin-bottom:10px';
  const lb='display:block;font-size:12px;font-weight:700;color:#192438;margin:0 0 4px';
  const bt=(v,t)=>'<button type="button" id="ipvT_'+v+'" onclick="ipalleVerifType(\''+v+'\')" style="flex:1;padding:11px;border-radius:10px;font-weight:800;font-size:14px;cursor:pointer;border:1.5px solid #192438;background:#fff;color:#192438">'+t+'</button>';
  return '<label style="'+lb+'">Rue (ou commune)</label>'+
    '<input type="search" id="ipvRue" placeholder="Ex. Grand Place" autocomplete="off" oninput="ipalleVerifRun()" style="'+st+'">'+
    '<label style="'+lb+'">Date des faits</label>'+
    '<input type="date" id="ipvDate" onchange="ipalleVerifRun()" oninput="ipalleVerifRun()" style="'+st+'">'+
    '<label style="'+lb+'">Type de collecte</label>'+
    '<div style="display:flex;gap:8px;margin-bottom:12px">'+bt('pmc','🟢 PMC')+bt('cart','🟤 Cartons')+'</div>'+
    '<div id="ipvResult"></div>';
}
let ipvType='cart';
function ipalleVerifType(t){
  ipvType=t;
  ['pmc','cart'].forEach(v=>{const b=document.getElementById('ipvT_'+v);if(!b)return;const on=v===t;b.style.background=on?'#192438':'#fff';b.style.color=on?'#fff':'#192438';});
  ipalleVerifRun();
}
function ipalleVerifRun(){
  const el=document.getElementById('ipvResult'); if(!el) return;
  const q=(document.getElementById('ipvRue').value||'').trim();
  const ds=document.getElementById('ipvDate').value;
  el.innerHTML=ipalleVerifHTML(q,ds,ipvType);
}
function ipalleVerifHTML(q,ds,type){
  if(q.length<3||!ds) return '<div style="font-size:12px;color:#9B8E7A">Renseigne la rue, la date et le type de collecte.</div>';
  const res=ipalleChercher(q);
  if(!res.length) return '<div style="color:#C0392B;font-size:13px">❌ Rue ou commune introuvable dans le calendrier Ipalle de Tournai</div>';
  const [Y,M,D]=ds.split('-').map(Number); const t0=new Date(Y,M-1,D);
  const fmt=d=>d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const ecart=d=>{const n=Math.round((d-t0)/864e5);return n===0?'le jour même':(n<0?'il y a '+(-n)+' j':'+'+n+' j')+' ';};
  const lib=type==='pmc'?'PMC':'Papiers-cartons';
  const byZone={}; res.forEach(r=>{(byZone[r.id]=byZone[r.id]||[]).push(r);});
  const li=(d,c)=>'<div style="font-size:13px;padding:3px 0 3px 8px;border-left:3px solid '+c+';margin:3px 0;text-transform:capitalize">'+fmt(d)+' <span style="color:#9B8E7A;text-transform:none;font-size:11px">('+ecart(d)+')</span></div>';
  return Object.keys(byZone).sort((a,b)=>a-b).map(id=>{
    const z=IPALLE[id]; const m=byZone[id];
    const all=ipDates(id,type);
    const hors=Y<IPALLE_ANNEES[0]||Y>IPALLE_ANNEES[IPALLE_ANNEES.length-1];
    const avant=all.filter(d=>d<t0).slice(-2), meme=all.filter(d=>+d===+t0), apres=all.filter(d=>d>t0).slice(0,2);
    const noms=m.slice(0,4).map(r=>ipEsc(r.rue||('Commune : '+r.commune))+(r.rue?' ('+ipEsc(r.commune)+')':'')).join(', ')+(m.length>4?'…':'');
    let corps;
    if(hors) corps='<div style="font-size:12px;color:#B9770E">⚠️ Calendrier non disponible pour '+Y+' (années disponibles : '+IPALLE_ANNEES.join(', ')+').</div>';
    else corps=
      '<div style="font-size:12px;font-weight:800;color:#192438;margin-top:8px">'+(type==='pmc'?'🟢':'🟤')+' '+lib+' — collectes autour du '+fmt(t0)+'</div>'+
      (meme.length?'<div style="background:#FDEDEC;border-radius:8px;padding:6px 10px;margin:6px 0;font-size:13px;font-weight:800;color:#C0392B">⚠️ Collecte '+lib+' ce jour-là</div>':'<div style="font-size:12px;color:#5D6D7E;margin:6px 0">Pas de collecte '+lib+' ce jour-là.</div>')+
      '<div style="font-size:11px;font-weight:700;color:#9B8E7A;margin-top:4px">Avant</div>'+(avant.length?avant.map(d=>li(d,z.c)).join(''):'<div style="font-size:12px;color:#9B8E7A;padding-left:8px">— aucune dans le calendrier</div>')+
      '<div style="font-size:11px;font-weight:700;color:#9B8E7A;margin-top:6px">Après</div>'+(apres.length?apres.map(d=>li(d,z.c)).join(''):'<div style="font-size:12px;color:#9B8E7A;padding-left:8px">— aucune dans le calendrier</div>');
    return '<div style="border:1.5px solid '+z.c+'66;border-left:6px solid '+z.c+';border-radius:12px;padding:12px 14px;margin-bottom:10px;background:#fff">'+
      '<div style="font-size:15px;font-weight:800;color:#192438">'+z.nom+'</div><div style="font-size:11px;color:#9B8E7A;margin-top:2px">'+noms+'</div>'+corps+'</div>';
  }).join('')+'<div style="font-size:10.5px;color:#9B8E7A">Hors collectes recyparc. Source : calendriers officiels Ipalle.</div>';
}
