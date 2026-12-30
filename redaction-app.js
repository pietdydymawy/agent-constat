// redaction-app.js — VERSION DE TEST du module Rédaction (branche feature/redaction-constats)
// Données conservées UNIQUEMENT sur l'appareil (localStorage, par compte). Rien n'est écrit dans Supabase.
// Seules lectures Supabase : profil de l'agent (nom) et appsac_partenaires() (liste des collègues).
// Articles, citations et phrases repris MOT POUR MOT des modèles Word (statut « issu_modele », non validés).
// Règles métier de Martin (11/12/2026) : voir docs/REGLES_METIER_TEST.md.
window.RedacApp = function (sb, user) {
'use strict';
const I={
 back:'<path d="M15 5l-7 7 7 7"/>',chev:'<path d="M9 5l7 7-7 7"/>',
 car:'<path d="M5 16h14v-4l-2-5H7l-2 5v4z"/><circle cx="8" cy="16.5" r="1.5"/><circle cx="16" cy="16.5" r="1.5"/>',
 leaf:'<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z"/><path d="M5 19l7-7"/>',
 rgp:'<path d="M4 21V5l8-2v18 M12 8h8v13 M8 7v.01 M8 11v.01 M8 15v.01 M16 12v.01 M16 16v.01"/>',
 doc:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6 M9 13h6 M9 17h3"/>',
 cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'
};
const ic=(k,c='ic')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const nowT=()=>{const d=new Date();return `${pad(d.getHours())}:${pad(d.getMinutes())}`};
const fr=iso=>{if(!iso)return '';const [y,m,d]=iso.split('-');return `${d}/${m}/${y}`};
const clone=o=>JSON.parse(JSON.stringify(o));

/* ── Matières ── */
const MAT={
 statio:{nom:'Stationnement',sous:'Code de la route + RGP art. 250',ic:'car',ac:'#1F4E8C'},
 rgp:{nom:'Règlement général de police',sous:'Cartons, dépôts sauvages, entretien',ic:'rgp',ac:'#6B4FA0'},
 env:{nom:'Environnement',sous:'Délinquance environnementale (mégots, dépôts…)',ic:'leaf',ac:'#157347'}
};
const MAX_PHOTOS=10; // 10 photos au plus ; 2 par page dans le Word (Piet, 23/12)

/* ── Référentiel des infractions (textes tels quels des modèles) ── */
const INTRO_SA='Règlement Général de Police de Tournai Art.250<br>Arrêté-Royal du 01/12/75 portant règlement général sur la police de circulation routière et de l’usage de la voie publique (Code de la Route) :';
const CH='Aucun chargement ou déchargement n’a été constaté.';
const SIG='Signalisation conforme en lieux et forme.';
const C_CH={k:'cCharg',label:'Aucun chargement ni déchargement constaté',txt:CH};
const C_SIG={k:'cSignal',label:'Signalisation conforme en lieux et forme',txt:SIG};
const C_RISQ={k:'cRisque',label:'Risque pour les piétons (manque de visibilité)',txt:'De ce fait, les piétons encourent un risque à cause du manque de visibilité.'};
const CIT241='« Art. 24, al. 1er, 1°: Il est interdit de mettre un véhicule à l\'arrêt ou en stationnement à tout endroit où il est manifestement susceptible de constituer un danger pour les autres usagers de la route ou de les gêner sans nécessité, notamment : sur les trottoirs et, dans les agglomérations, sur les accotements en saillie, sauf réglementation locale. »';
const CITBANDES='« Art. 25, 1, 9° : « Il est interdit de mettre un véhicule en stationnement sur la chaussée lorsque celle-ci est divisée en bandes de circulation, sauf aux endroits pourvus du signal E9a ou E9b. »';
const CIT245='« Art. 24, al.1er, 5° : Il est interdit de mettre un véhicule à l’arrêt ou en stationnement à tout endroit où il est manifestement susceptible de constituer un danger pour les autres usagers de la route ou de les gêner sans nécessité, notamment : Sur la chaussée, dans les passages inférieurs, dans les tunnels et sauf règlementation locale, sous les ponts. »';
const CIT_PMR='« Art. 25.1, 14°: Il est interdit de mettre un véhicule en stationnement aux emplacements de stationnement signalés comme prévu à l\'article 70.2.1.3°, c de l\'arrêté royal du 1er décembre 1975 portant règlement général sur la police de la circulation routière et de l\'usage de la voie publique, sauf pour les véhicules utilisés par les personnes handicapées titulaires de la carte spéciale visée à l\'article 27.4.1 ou 27.4.3 de l\'arrêté royal du 1er décembre 1975 portant règlement général sur la police de la circulation routière et de l\'usage de la voie publique. »';
const C_PMR={k:'cPmr',label:'Aucune carte PMR au pare-brise',txt:'Aucun document règlementaire ou carte d’identification « PMR » n’est apposé au pare-brise.'};
const INF={
 trottoir:{mat:'statio',titre:'Trottoir',sous:'Modèle « Trottoir »',art:'Art. 24, al. 1er, 1°',cit:CIT241,statut:'issu_modele',
   verbe:'nous avons constaté',constat:'un véhicule stationné sur le trottoir.',conf:[C_CH]},
 pp_dessus:{mat:'statio',titre:'Passage piéton : sur le passage',sous:'Modèle « Passage Piéton Dessus »',art:'Art. 24, al. 1er, 4° (2)',statut:'issu_modele',
   cit:'« Art. 24, al. 1er, 4° (2) : Il est interdit de mettre un véhicule à l\'arrêt ou en stationnement à tout endroit où il est manifestement susceptible de constituer un danger pour les autres usagers de la route ou de les gêner sans nécessité, notamment : sur les passages pour piétons, sur les passages pour cyclistes et conducteurs de cyclomoteurs à deux roues et sur la chaussée à moins de 3 mètres en deçà de ces passages. »',
   constat:'un véhicule stationné sur un passage piéton.',conf:[C_RISQ,C_CH,C_SIG]},
 pp_3m:{mat:'statio',titre:'Passage piéton : à moins de 3 m',sous:'Modèle « Passage Piéton -3 m »',art:'Art. 24, al. 1er, 4° (2)',statut:'issu_modele',
   cit:'« Art. 24, al. 1er, 4° (2): Il est interdit de mettre un véhicule à l\'arrêt ou en stationnement à tout endroit où il est manifestement susceptible de constituer un danger pour les autres usagers de la route ou de les gêner sans nécessité, notamment : sur les passages pour piétons, sur les passages pour cyclistes et conducteurs de cyclomoteurs à deux roues et sur la chaussée à moins de 3 mètres en deçà de ces passages. »',
   constat:'un véhicule stationné à moins de trois mètres d’un passage piéton.',conf:[C_RISQ,C_CH,C_SIG]},
 lignes_jaunes:{mat:'statio',titre:'Ligne jaune discontinue',sous:'Modèle « Lignes Jaunes »',art:'Art. 25.1, 10°',statut:'issu_modele',
   cit:'« Art. 25.1, 10° : Il est interdit de mettre un véhicule en stationnement : sur la chaussée, le long de la ligne discontinue de couleur jaune, prévue à l’article 75.1.2°de l’arrêté royal du 1er décembre 1975 portant règlement général sur la police de la circulation routière et de l’usage de la voie publique. »',
   constat:'un véhicule stationné sur la rue le long d’une ligne discontinue de couleur jaune.',conf:[C_SIG,C_CH]},
 pmr:{mat:'statio',titre:'Emplacement PMR',sous:'Modèle « PMR »',art:'Art. 25.1, 14°',statut:'issu_modele',
   cit:'« Art. 25.1, 14°: Il est interdit de mettre un véhicule en stationnement aux emplacements de stationnement signalés comme prévu à l\'article 70.2.1.3°, c de l\'arrêté royal du 1er décembre 1975 portant règlement général sur la police de la circulation routière et de l\'usage de la voie publique, sauf pour les véhicules utilisés par les personnes handicapées titulaires de la carte spéciale visée à l\'article 27.4.1 ou 27.4.3 de l\'arrêté royal du 1er décembre 1975 portant règlement général sur la police de la circulation routière et de l\'usage de la voie publique. »',
   constat:'un véhicule stationné sur un emplacement réservé aux personnes à mobilité réduite.',
   conf:[{k:'cPmr',label:'Aucune carte PMR au pare-brise',txt:'Aucun document règlementaire ou carte d’identification « PMR » n’est apposé au pare-brise.'},C_CH,C_SIG]},
 reine_astrid:{mat:'statio',titre:'Place Reine Astrid (chaussée)',sous:'Modèle « Chaussée Place Reine Astrid »',art:'Art. 24, al. 1er, 5e',statut:'issu_modele',
   cit:'« Art. 24, al. 1er, 5e: Il est interdit de mettre un véhicule à l\'arrêt ou en stationnement à tout endroit où il est manifestement susceptible de constituer un danger pour les autres usagers de la route ou de les gêner sans nécessité, notamment : Sur la chaussée, dans les passages inférieurs, dans les tunnels et sauf règlementation locale, sous les ponts. »',
   constat:'qu’un véhicule était stationné sur la chaussée, place Reine Astrid.',
   conf:[{k:'cGene',label:'Gêne de la circulation (voie à double sens occupée)',txt:'Ce stationnement gênait la circulation, car le véhicule occupait une voie de circulation à double sens, entravant ainsi le passage des autres usagers.'},C_CH]},
 saillie:{mat:'statio',titre:'Stationnement en saillie',sous:'Modèle « Saillie »',art:'Art. 24, al. 1er, 1°',cit:CIT241,statut:'issu_modele',
   constat:'que le véhicule était stationné en saillie sur l’accotement,',
   conf:[{k:'cE9',label:'Aucun signal E9e ou E9f ne l\'autorise',txt:'alors qu’aucune signalisation de type E9e ou E9f ne l’autorise à l’endroit des faits.'},C_CH,C_SIG]},
 zone_rencontre:{mat:'statio',titre:'Zone de rencontre / résidentielle',sous:'Modèle « Zone de rencontre » (la citation vise les zones résidentielles : à valider)',art:'Art. 22bis 4° a)',statut:'issu_modele',
   cit:'« Art. 22 bis, 4° a) : Dans les zones résidentielles, le stationnement est interdit, sauf :<br>- aux emplacements qui sont délimités par des marques routières ou un revêtement de couleur différente et sur lesquels est reproduite la lettre « P » ;<br>- aux endroits où un signal routier l’autorise». »',
   constat:'un véhicule stationné en dehors d’un emplacement tracé au sol.',conf:[C_CH,C_SIG]},
 zone_pietonne:{mat:'statio',titre:'Zone piétonne',sous:'Modèle « Zone de Piétonne »',art:'Art. 22sexies2',statut:'issu_modele',
   cit:'« Art. 22sexies2 : Dans les zones piétonnes, le stationnement est interdit. »',
   constat:'un véhicule stationné dans une zone piétonne.',conf:[C_CH,C_SIG]},
 contresens:{mat:'statio',titre:'Stationnement à contresens',sous:'Modèle « Contresens »',art:'Art. 23.1, 1°',statut:'issu_modele',
   cit:'« Art. 23.1, 1°: Tout véhicule à l’arrêt ou en stationnement doit être rangé à droite par rapport au sens de la marche. »',
   constat:'un véhicule stationné à contresens par rapport au sens de la marche.',conf:[C_CH]},
 passage_3m:{mat:'statio',titre:'Passage libre de moins de 3 m',sous:'Modèle « 3m de passage »',art:'Art. 25.1, 7°',statut:'issu_modele',
   cit:'« Art. 25.1, 7°: Lorsque la largeur du passage libre sur la chaussée serait réduite à moins de 3 mètres». »',
   verbe:'nous avons constaté',constat:'un véhicule stationné laissant un passage libre de moins de 3 mètres.',
   conf:[C_CH,C_SIG,{k:'cSecours',label:'Passage d\'un véhicule de secours compliqué',txt:'Nous notons que le passage d’un véhicule de secours s’avère compliqué, voire impossible.'}]},
 bus:{mat:'statio',titre:'Arrêt de bus (moins de 15 m)',sous:'Modèle « Bus »',art:'Art. 25.1, 2°',statut:'issu_modele',
   cit:'« Art 25.1, 2°: Il est interdit de mettre un véhicule à l\'arrêt ou en stationnement à moins de 15 mètres de part et d\'autre d\'un panneau indiquant un arrêt d\'autobus, de trolleybus ou de tram. »',
   constat:'un véhicule stationné à moins de 15m d’un arrêt de bus.',conf:[C_CH,C_SIG]},
 carrefour:{mat:'statio',titre:'Carrefour',sous:'Modèle « Carrefour »',art:'Art. 24, al.1er, 7°',statut:'issu_modele',
   cit:'« Art. 24, al.1er, 7° : « Il est interdit de mettre un véhicule à l\'arrêt ou en stationnement aux abords des carrefours, à moins de 5 mètres du prolongement du bord le plus rapproché de la chaussée transversale, sauf règlementation locale. »',
   constat:'un véhicule stationné dans un carrefour.',conf:[C_CH,{k:'cGeneC',label:'Stationnement gênant pour la circulation',txt:'Le stationnement était gênant pour la circulation.'}]},
 chaussee:{mat:'statio',titre:'Chaussée',sous:'Modèle « Chaussée »',art:'Art. 24, al.1er, 5°',cit:CIT245,statut:'issu_modele',
   verbe:'nous avons constaté',constat:'un véhicule stationné sur la chaussée.',conf:[C_CH]},
 chaussee_pasture:{mat:'statio',titre:'Chaussée : place Roger de la Pasture',sous:'Modèle « Chaussée - Place Roger de la Pasture »',art:'Art. 24, al.1er, 5°',cit:CIT245,statut:'issu_modele',
   constat:'qu’un véhicule était stationné sur la chaussée, bien que celle-ci soit divisée en bandes de circulation.',
   conf:[{k:'cEntrave',label:'Entrave à la circulation des autres véhicules',txt:'Ce stationnement entravait la circulation des autres véhicules au lieu des constatations.'},
    {k:'cPasture',label:'Place à deux sens : libre circulation, accès et manœuvres gênés',txt:'La place Roger de la Pasture est à deux sens de circulation, et le véhicule, stationné de la sorte, empêche la libre circulation des véhicules, l’accès aux emplacements de stationnement et est susceptible de gêner les manœuvres des autres véhicules.'},C_CH]},
 chaussee_bandes:{mat:'statio',titre:'Chaussée divisée en bandes (Avenue Delmée)',sous:'Modèle « Chaussée Avenue Delmée »',art:'Art. 25. 1,9°',statut:'issu_modele',cit:CITBANDES,
   constat:'qu’un véhicule était stationné sur la chaussée, bien que celle-ci soit divisée en bandes de circulation.',
   conf:[{k:'cBande',label:'Passage entravé sur la bande de circulation',txt:'Ce stationnement entravait le passage sur ladite bande de circulation.'},
    {k:'cEvitement',label:'Zone d\'évitement matérialisée au sol',txt:'Par ailleurs, une zone d’évitement est matérialisée au sol pour marquer la séparation des bandes de circulation.'},C_CH]},
 chaussee_doublet:{mat:'statio',titre:'Chaussée divisée en bandes (Doublet)',sous:'Modèle « Chaussée Doublet »',art:'Art. 25. 1,9°',statut:'issu_modele',cit:CITBANDES,
   verbe:'nous avons constaté',constat:'un véhicule stationné sur la chaussée alors que celle-ci est divisée en bandes de circulation.',
   conf:[{k:'cBande',label:'Passage entravé sur la bande de circulation',txt:'Ce stationnement entravait le passage sur ladite bande de circulation.'},C_CH]},
 chaussee_oblique:{mat:'statio',titre:'Chaussée, non parallèle (Bld Lalaing, Bara, Léopold)',sous:'Modèle « Chaussée Bld oblique » · coquille « ous avons constaté » du modèle signalée',art:'Art. 23.2, al. 1er,2° & Art. 24, al. 1er, 5e',statut:'issu_modele',
   cit:'« Art. 23.2, al. 1er, 2e: Tout véhicule rangé totalement ou partiellement sur la chaussée doit être placé : parallèlement au bord de la chaussée, sauf aménagement particulier des lieux »'+'<br><br>'+'« Art. 24, al. 1er, 5e: Il est interdit de mettre un véhicule à l\'arrêt ou en stationnement à tout endroit où il est manifestement susceptible de constituer un danger pour les autres usagers de la route ou de les gêner sans nécessité, notamment : Sur la chaussée, dans les passages inférieurs, dans les tunnels et sauf règlementation locale, sous les ponts. »',
   verbe:'nous avons constaté',constat:'la présence d’un véhicule stationné en partie sur la chaussée.',
   conf:[{k:'cParallele',label:'Pas stationné parallèlement au bord',txt:'De plus, celui-ci n’était pas stationné parallèlement au bord de la chaussée.'},C_CH]},
 dispositif:{mat:'statio',titre:'Dispositif surélevé',sous:'Modèle « Dispositif surélevé »',art:'Art. 22ter.1, 3°',statut:'issu_modele',
   cit:'« Art. 22ter.1, 3°: Sur les voies publiques munies de dispositifs surélevés, qui sont annoncés par les signaux A14 et F87, ou qui, aux carrefours, sont seulement annoncés par un signal A14 ou qui sont situés dans une zone délimitée par les signaux F4a et F4b, l\'arrêt et le stationnement sont interdits sur ces dispositifs, sauf règlementation locale. »',
   constat:'un véhicule stationné sur un dispositif surélevé annoncé par un signal A14.',conf:[C_CH,C_SIG]},
 e1_riviere:{mat:'statio',titre:'Panneau E1 (rue de la Rivière)',sous:'Modèle « E1 Rivière »',art:'Art. 70.2.1',statut:'issu_modele',
   cit:'« Art. 70.2.1: Ne pas respecter les signaux E1, E3, E5, E7 et de type E9 relatifs à l\'arrêt et au stationnement. »',
   constat:'un véhicule stationné à un endroit où il ne respecte pas l’indication du panneau E1.',
   conf:[{k:'cEvitE1',label:'Zone d\'évitement (passage étroit à double sens)',txt:'De plus, une zone d\'évitement a été tracée au sol afin de matérialiser l\'interdiction de stationnement dû à l\'étroitesse du passage réservé à la circulation s\'établissant dans les deux sens.'},C_CH,C_SIG]},
 e1:{mat:'statio',titre:'Panneau E1',sous:'Modèle « E1 »',art:'Art. 70.2.1',cit:'« Art. 70.2.1: Ne pas respecter les signaux E1, E3, E5, E7 et de type E9 relatifs à l\'arrêt et au stationnement. »',statut:'issu_modele',
   constat:'un véhicule stationné à un endroit où il ne respecte pas l’indication du panneau E1.',conf:[C_CH,C_SIG]},
 e1_pompe:{mat:'statio',titre:'Panneau E1 avec flèche (pompe à essence)',sous:'Modèle « E1 avec flèche additionnelle (pompe à essence) »',art:'Art. 70.2.1',cit:'« Art. 70.2.1: Ne pas respecter les signaux E1, E3, E5, E7 et de type E9 relatifs à l\'arrêt et au stationnement. »',statut:'issu_modele',
   constat:'un véhicule stationné à un endroit où il ne respecte pas l’indication du panneau E1 avec la flèche additionnelle.',
   conf:[{k:'cPompe',label:'Gêne la vision à la sortie de la pompe à essence',txt:'Le véhicule gêne la vision des conducteurs qui quittent la pompe à essence.'},C_CH,C_SIG]},
 e3:{mat:'statio',titre:'Panneau E3',sous:'Modèle « E3 »',art:'Art. 70.2.1',cit:'« Art. 70.2.1: Ne pas respecter les signaux E1, E3, E5, E7 et de type E9 relatifs à l\'arrêt et au stationnement. »',statut:'issu_modele',
   constat:'un véhicule stationné à un endroit où il ne respecte pas l’indication du panneau E3.',conf:[C_CH,C_SIG]},
 e9_30min:{mat:'statio',titre:'Panneau E9a ou E9j + G7c (30 minutes)',sous:'Modèle « E9a ou j avec panneau Ad. 30 min »',art:'Art. 70.2.1',cit:'« Art. 70.2.1: Ne pas respecter les signaux E1, E3, E5, E7 et de type E9 relatifs à l\'arrêt et au stationnement. »',statut:'issu_modele',
   choix:{k:'panneau',label:'Panneau présent sur place',options:['E9a','E9j']},
   constat:'un véhicule stationné à un endroit où il ne respecte pas l’indication des panneaux {choix} et G7c, prévoyant le stationnement des véhicules limité à 30 minutes.',
   conf:[{k:'cCharg',label:'Aucun chargement ni déchargement constaté',txt:'Aucun chargement ou déchargement constaté.'},C_SIG]},
 e9f_barge:{mat:'statio',titre:'Panneau E9f (Barge)',sous:'Modèle « E9f (Barge) »',art:'Art. 70.2.1',cit:'« Art. 70.2.1: Ne pas respecter les signaux E1, E3, E5, E7 et de type E9 relatifs à l\'arrêt et au stationnement. »',statut:'issu_modele',
   verbe:'nous avons constaté',constat:'que le véhicule ne respectait pas la signalisation de type E9f.',
   conf:[{k:'cE9f',label:'E9f : stationnement prévu en partie sur le trottoir',txt:'Celle-ci prévoit un stationnement en partie sur le trottoir.'},C_CH]},
 hachure:{mat:'statio',titre:'Hachuré (îlot, zone d\'évitement)',sous:'Modèle « Hachuré »',art:'Art. 77.4',statut:'issu_modele',
   cit:'« Art. 77.4 : Il est interdit de s\'arrêter ou de stationner sur les marques au sol des îlots directionnels et des zones d\'évitement. »',
   constat:'un véhicule stationné alors qu’un traçage au sol l’interdit.',conf:[C_CH,C_SIG]},
 pmr_2e:{mat:'statio',titre:'PMR : 2e emplacement (6 à 12 m)',sous:'Modèle « PMR 2ème emplacement »',art:'Art. 25.1, 14°',cit:CIT_PMR,statut:'issu_modele',
   constat:'un véhicule stationné sur un emplacement réservé aux personnes à mobilité réduite.',
   conf:[C_PMR,C_CH,C_SIG,{k:'c2e',label:'Sur le deuxième emplacement (6 à 12 m)',txt:'Le véhicule est stationné sur le deuxième emplacement, soit entre 6 et 12 mètres.'}]},
 pmr_invalide:{mat:'statio',titre:'PMR : carte non valide',sous:'Modèles « PMR invalide » et « PMR non conforme » fusionnés',art:'Art. 25.1, 14°',cit:CIT_PMR,statut:'issu_modele',
   constat:'un véhicule stationné sur un emplacement réservé aux personnes à mobilité réduite.',
   conf:[{k:'cPmrInv',label:'Carte PMR apposée mais non valide',txt:'Le document règlementaire ou carte d’identification « PMR » apposé au pare-brise n’est pas valide.'},C_CH,C_SIG]},
 pmr_non_visible:{mat:'statio',titre:'PMR : carte cachée (validité invérifiable)',sous:'Modèle « PMR non visible » · Art. 25.1, 14° (choix de Martin, D-20)',art:'Art. 25.1, 14°',statut:'issu_modele',
   cit:CIT_PMR,
   intro:'Aux jour, heure et adresse mentionnés supra,',verbe:'nous avons constaté',constat:'un véhicule stationné sur un emplacement réservé aux personnes à mobilité réduite.',
   conf:[{k:'cCachee',label:'Carte PMR apposée mais cachée',txt:'Une carte d’identification « PMR » est apposée au pare-brise. Cachée, nous ne pouvons pas vérifier sa validité.'},C_CH,C_SIG]},
 parallele:{mat:'statio',titre:'Non parallèle au bord (perpendiculaire)',sous:'Modèle « Parallèle »',art:'Art. 23.2, al. 1er 2°)',statut:'issu_modele',
   cit:'« Art. 23.2, al. 1er 2°: Tout véhicule rangé totalement ou partiellement sur la chaussée doit être placé :'+'<br>'+'2° parallèlement au bord de la chaussée, sauf aménagement particulier des lieux. »',
   constat:'un véhicule stationné perpendiculairement au bord de la chaussée et aucun aménagement ne le permettant.',conf:[C_CH]},
 piste_cyclable:{mat:'statio',titre:'Piste cyclable',sous:'Modèle « Piste cyclable »',art:'Art. 24, al. 1er, 2° (2)',statut:'issu_modele',
   cit:'« Art. 24, al. 1er, 2° (2) : Il est interdit de mettre un véhicule à l\'arrêt ou en stationnement à tout endroit où il est manifestement susceptible de constituer un danger pour les autres usagers de la route ou de les gêner sans nécessité, notamment : sur les pistes cyclables et à moins de 3 mètres de l’endroit où les cyclistes et les conducteurs de cyclomoteurs à deux roues sont obligés de quitter la piste cyclable pour circuler sur la chaussée ou de quitter la chaussée pour circuler sur la piste cyclable. »',
   constat:'un véhicule stationné sur une piste cyclable.',conf:[C_CH,C_SIG]},
 trottoir_obstacle:{mat:'statio',titre:'Trottoir (obstacle : passage PMR impossible)',sous:'Modèle « Trottoir (obstacle) »',art:'Art. 24, al. 1er, 1°',cit:CIT241,statut:'issu_modele',
   constat:'un véhicule stationné sur le trottoir.',
   conf:[{k:'cObst',label:'Aucune place pour le passage PMR / usagers faibles',txt:'Nous constatons également que le véhicule ne laisse aucune place pour le passage d’une personne à mobilité réduite et des usagers faibles obligeant, ceux-ci à emprunter la chaussée.'},C_CH]},
 // RGP et Environnement : articles repris de l'inventaire des modèles ; texte complet à intégrer dès réception des modèles.
 rgp_cartons_prop:{mat:'rgp',titre:'Cartons : suspect propriétaire',sous:'Modèle « Cartons suspect propriétaire »',art:'Art. 176 A et 176 D du RGP',statut:'a_integrer',personne:'SUSPECT',document:true},
 rgp_cartons_rue:{mat:'rgp',titre:'Cartons : suspect réside dans la rue',sous:'Modèle « Cartons suspect réside dans la rue »',art:'Art. 176 A et 176 D du RGP',statut:'a_integrer',personne:'SUSPECT',document:true},
 rgp_depot_prop:{mat:'rgp',titre:'Dépôt sauvage : propriétaire',sous:'Modèle « Dépôt sauvage propriétaire »',art:'Art. 176 D du RGP',statut:'a_integrer',personne:'SUSPECT',document:true},
 rgp_depot_rue:{mat:'rgp',titre:'Dépôt sauvage : suspect réside dans la rue',sous:'Modèle « Dépôt sauvage suspect réside dans la rue »',art:'Art. 176 D du RGP',statut:'a_integrer',personne:'SUSPECT',document:true},
 rgp_terrain_loc:{mat:'rgp',titre:'Entretien de terrain : locataire',sous:'Modèle « Entretien terrain locataire »',art:'Art. 166 du RGP',statut:'a_integrer',personne:'PERSONNE IDENTIFIEE',document:false},
 rgp_terrain_prop:{mat:'rgp',titre:'Entretien de terrain : propriétaire',sous:'Modèle « Entretien terrain propriétaire »',art:'Art. 166 du RGP',statut:'a_integrer',personne:'PERSONNE IDENTIFIEE',document:false},
 rgp_trottoir_prop:{mat:'rgp',titre:'Entretien de trottoir : propriétaire',sous:'Modèle « Entretien trottoir propriétaire »',art:'Art. 50 et 148 du RGP',statut:'a_integrer',personne:'PERSONNE IDENTIFIEE',document:false},
 env_megot:{mat:'env',titre:'Mégot / abandon de petits déchets',sous:'Modèle « Mégot » (plusieurs déchets possibles)',art:'Art. 1er, 2° du Règlement relatif à la délinquance environnementale',statut:'a_integrer',personne:'CONTREVENANT',document:false},
 env_depot_sans_rn:{mat:'env',titre:'Dépôt sauvage : absence de RN',sous:'Modèle 16',art:'Art. 1er, 2° du Règlement relatif à la délinquance environnementale',statut:'a_integrer',personne:'SUSPECT',document:true},
 env_depot_loc:{mat:'env',titre:'Dépôt sauvage : locataire',sous:'Modèle 17',art:'Art. 1er, 2° du Règlement relatif à la délinquance environnementale',statut:'a_integrer',personne:'SUSPECT',document:true},
 env_depot_ident:{mat:'env',titre:'Dépôt sauvage : personne identifiée',sous:'Modèle 18',art:'Art. 1er, 2° du Règlement relatif à la délinquance environnementale',statut:'a_integrer',personne:'PERSONNE IDENTIFIEE',document:true},
 env_depot_prop:{mat:'env',titre:'Dépôt sauvage : propriétaire',sous:'Modèle 19',art:'Art. 1er, 2° du Règlement relatif à la délinquance environnementale',statut:'a_integrer',personne:'SUSPECT',document:true},
 env_egouts:{mat:'env',titre:'Introduction de matières dans les égouts',sous:'Modèle 20 (texte du modèle à vérifier)',art:'Art. 2.1° du Règlement relatif à la délinquance environnementale',statut:'a_integrer',personne:'CONTREVENANT',document:false}
};
const VILLES=['Tournai','Barry','Beclers','Blandain','Chercq','Ere','Esplechin','Froidmont','Froyennes','Gaurain-Ramecroix','Havinnes','Hertain','Kain','Lamain','Marquain','Maulde','Melles','Mont-Saint-Aubert','Mourcourt','Orcq','Quartes','Ramegnies-Chin','Rumillies','Saint-Maur','Templeuve','Thimougies','Vaulx','Vezon','Warchin','Willemeau'];
// Codes postaux (feuille « Ville - Village » du tableau Statio ; Barry corrigé en 7534)
const CP={Tournai:'7500',Ere:'7500','Saint-Maur':'7500',Orcq:'7501',Esplechin:'7502',Froyennes:'7503',Froidmont:'7504',Willemeau:'7506',Templeuve:'7520','Ramegnies-Chin':'7520',Chercq:'7521',Marquain:'7522',Lamain:'7522',Hertain:'7522',Blandain:'7522','Gaurain-Ramecroix':'7530',Havinnes:'7531',Beclers:'7532',Thimougies:'7533',Maulde:'7534',Barry:'7534',Vaulx:'7536',Vezon:'7538',Rumillies:'7540',Quartes:'7540',Melles:'7540',Kain:'7540','Mont-Saint-Aubert':'7542',Mourcourt:'7543',Warchin:'7548'};
/* Plaque : stockée sans tirets ; mise en forme belge 1-ABC-123, ancienne belge ABC-123, française AB-123-CD.
   Mode « brut » (d.plaqueBrut) : le texte saisi est repris tel quel (plaque étrangère ou ancien format). */
const plaqueNue=p=>String(p||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function plaqueForme(p){ // mise en forme progressive, aussi pendant la frappe ; au-delà de 7 caractères : laissée telle quelle (sans doute étrangère)
 const n=plaqueNue(p);if(n.length>7)return n;let m;
 if((m=n.match(/^([1-9])([A-Z]{0,3})(\d{0,3})$/))&&(!m[3]||m[2].length===3))return [m[1],m[2],m[3]].filter(Boolean).join('-');
 if((m=n.match(/^([A-Z]{2})(\d{1,3})([A-Z]{0,2})$/))&&(!m[3]||m[2].length===3))return [m[1],m[2],m[3]].filter(Boolean).join('-');
 if((m=n.match(/^([A-Z]{3})(\d{1,3})$/)))return `${m[1]}-${m[2]}`;
 return n;
}
const plaquePV=(p,brut)=>brut?String(p||'').toUpperCase().trim():plaqueForme(p);
const plaqueD=d=>plaquePV(d.plaque,d.plaqueBrut);
// Lecture automatique de plaque mise de côté à la demande de Martin (11/12, peu fiable) : code conservé, bouton masqué.
const LECTURE_PLAQUE=false;
const villePV=v=>CP[v]?`${CP[v]} ${v}`:v;
// Position par rapport au numéro : libellés du tableau Statio
const QUALS=['à proximité du n°','du côté opposé au numéro',''];
const qualMigre=q=>q==='opposé au'?'du côté opposé au numéro':(q==='à proximité du'||q==='devant le')?'à proximité du n°':q;
// Noms de fichiers des modèles Word (pour l'association automatique)
const MODELE_NOMS={trottoir:['Trottoir'],pp_dessus:['Passage Piéton Dessus','Passage piéton'],pp_3m:['Passage Piéton -3 m','Passage piéton -3 mètres'],lignes_jaunes:['Lignes Jaunes'],pmr:['PMR'],
 reine_astrid:['Place Reine Astrid','Chaussée Place Reine Astrid'],saillie:['Saillie'],zone_rencontre:['Zone de rencontre'],zone_pietonne:['Zone piétonne','Zone de Piétonne'],contresens:['Contresens'],
 passage_3m:['-3m de passage','3m de passage'],bus:['Bus'],carrefour:['Carrefour'],chaussee:['Chaussée'],chaussee_pasture:['Chaussée - Place Roger de la Pasture'],chaussee_bandes:['Chaussée Avenue Delmée'],
 chaussee_doublet:['Chaussée Doublet'],chaussee_oblique:['Chaussée Bld oblique Lalaing - Bara - Léopold','Chaussée Bld oblique'],dispositif:['Dispositif surélevé'],e1_riviere:['E1 (Rivière)','E1 Rivière'],
 e1:['E1'],e1_pompe:['E1 avec flèche additionnelle (pompe à essence)'],e3:['E3'],e9_30min:['E9a ou j avec panneau Ad. 30 min'],e9f_barge:['E9f (Barge)'],hachure:['Hachuré'],pmr_2e:['PMR 2ème emplacement'],
 pmr_invalide:['PMR invalide','PMR non conforme'],pmr_non_visible:['PMR non visible'],parallele:['Parallèle'],piste_cyclable:['Piste cyclable'],trottoir_obstacle:['Trottoir (obstacle)']};
const MARQUES=['Alfa Romeo','Audi','BMW','Citroën','Cupra','Dacia','DS','Fiat','Ford','Honda','Hyundai','Jaguar','Jeep','Kia','Land Rover','Lexus','Mazda','Mercedes-Benz','MG','Mini','Mitsubishi','Nissan','Opel','Peugeot','Porsche','Renault','Seat','Skoda','Smart','Subaru','Suzuki','Tesla','Toyota','Volkswagen','Volvo'];
const DEMO={plaque:'1-DEM-001',marque:'Voiture fictive',ville:'Tournai',rue:'Rue de l\'Exemple',qual:'à proximité du n°',num:'12',
 pNom:'EXEMPLE',pPrenom:'Personne',pAdresse:'Rue Imaginaire 1, 7500 Tournai',docDesc:'un courrier fictif au nom de la personne',pCiv:'Madame',pNaiss:'1990-01-01',pRue:'Rue Imaginaire',pNumA:'1',pVille:'7500 Tournai',pRN:'00.00.00-000.00',depNature:'deux sacs poubelle fictifs et des cartons',docType:'un courrier fictif',docSac:'le sac bleu fictif',docPosSac:'au sommet du dépôt',docEndroit:'sur le dessus du contenu du sac',megAttitude:'calme (fictif)',megDiscussion:'Discussion fictive de test.'};

/* ── Stockage local (par compte) ── */
const uid=(user&&user.id)||'anon';
const K_DRAFTS='appsac-redac-test-brouillons-'+uid, K_BIN='appsac-redac-test-binome-'+uid, K_CFG='appsac-redac-test-reglages-'+uid;
let MA_SIG='', MOI='Agent', AGENTS=[], PROFIL={prenom:'',nom:''}, AG_PV={}, MODELES=[];
// Nom tel qu'il figure sur les PV : « Nom P. »
const nomCourt=(prenom,nom)=>[nom,prenom?prenom.trim()[0].toUpperCase()+'.':''].filter(Boolean).join(' ');
const nomPV=()=>CFG.nomPV||nomCourt(PROFIL.prenom,PROFIL.nom)||MOI;
/* Nom du second agent sur le PV : réglage de l'agent rédacteur (CFG.nomsPV) d'abord, sinon « Nom P. » tiré de la liste des collègues.
   Aucun nom n'est écrit dans le code : un profil incomplet (prénom vide) se corrige ici ou dans le profil. */
const agent2PV=d=>d.agent2?((CFG.nomsPV||{})[d.agent2]||AG_PV[d.agent2]||d.agent2):'';
let drafts=[];try{drafts=JSON.parse(localStorage.getItem(K_DRAFTS)||'[]')}catch(e){}
// anciens brouillons de la première version de test (sans matière)
drafts.forEach(d=>{if(!d.mat)d.mat='statio';d.qual=qualMigre(d.qual);if(!d.photos||!Array.isArray(d.photos))d.photos=[];if(!d.conf)d.conf={cRisque:!!d.cRisque,cCharg:!!d.cCharg,cSignal:!!d.cSignal};});
const saveDrafts=()=>{try{localStorage.setItem(K_DRAFTS,JSON.stringify(drafts));return true}catch(e){toast('Mémoire du téléphone pleine : supprimez des brouillons ou des photos');return false}};
let CFG={codeStatio:'',initiales:'',nomPV:'',nomsPV:{},next:{statio:1,rgp:1,env:1}};
try{const c=JSON.parse(localStorage.getItem(K_CFG)||'{}');CFG=Object.assign(CFG,c);CFG.next=Object.assign({statio:1,rgp:1,env:1},c.next||{})}catch(e){}
/* Constat en cours (Martin, 18/12) : gardé à chaque saisie pour le reprendre après une fausse manœuvre
 * (appli fermée, retour arrière, « Mes constats » sans enregistrer). Effacé à l'enregistrement ou sur demande. */
const K_ENCOURS='appsac-redac-test-encours-'+uid;
let ENCOURS=null;try{ENCOURS=JSON.parse(localStorage.getItem(K_ENCOURS)||'null')}catch(e){}
/* Second passage (Martin, 18/12) : pour lever le doute « chargement / déchargement », l'agent repasse et note l'heure.
 * Infractions concernées par défaut : panneaux E1, E3, E9…, ligne jaune, zone de rencontre, zone piétonne ;
 * l'agent étend ou réduit la liste dans « Mes réglages ». Un rappel est donné 10 min après la photo principale. */
const P2_DEFAUT=['e1','e1_riviere','e1_pompe','e3','e9_30min','e9f_barge','lignes_jaunes','zone_rencontre','zone_pietonne'];
const listeP2=()=>Array.isArray(CFG.p2)?CFG.p2:P2_DEFAUT;
const estP2=d=>!!d&&d.mat==='statio'&&listeP2().includes(d.type);
const RAPPEL_MIN=10;
const heureTxt=h=>String(h||'').replace(':','h');
// Phrase PROPOSÉE (pas dans les modèles : à valider par la hiérarchie, D-23) ; ajoutée seulement si l'agent coche.
/* Dès que l'agent saisit l'heure du second passage, la phrase est cochée d'office (il l'a demandée en saisissant l'heure) ;
 * il peut la décocher à l'étape Constatations (p2Phrase=false). Avant : décochée par défaut, l'heure saisie n'apparaissait jamais dans le constat. */
const p2Actif=d=>!!(d&&d.heure2&&d.p2Phrase!==false);
const phraseP2=d=>p2Actif(d)?`Lors d’un second passage à ${heureTxt(d.heure2)}, le véhicule se trouvait toujours au même endroit.`:'';
const K_RAPPELS='appsac-redac-test-rappels-'+uid;
let RAPPELS=[];try{RAPPELS=JSON.parse(localStorage.getItem(K_RAPPELS)||'[]')}catch(e){}
const saveRappels=()=>{try{localStorage.setItem(K_RAPPELS,JSON.stringify(RAPPELS))}catch(e){}};
/* Journal d'utilisation (sur l'appareil) : pour mesurer l'intérêt de l'application.
   Aucune donnée sur les contrevenants : ni plaque, ni nom, ni adresse ; seulement des événements et des durées. */
const K_LOG='appsac-redac-test-journal-'+uid, K_LOGQ='appsac-redac-test-journal-envoi-'+uid;
function journal(evt,d,extra){
 try{const l=JSON.parse(localStorage.getItem(K_LOG)||'[]');const now=Date.now();
  l.push(Object.assign({quand:new Date(now).toISOString(),evenement:evt,matiere:d?d.mat:'',infraction:d&&d.type||'',constat:d?String(d.id):'',minutes_depuis_creation:d&&d.id?Math.round((now-d.id)/600)/100:'',photos:d&&d.photos?d.photos.length:''},extra||{}));
  while(l.length>5000)l.shift();localStorage.setItem(K_LOG,JSON.stringify(l));
  const e=l[l.length-1];
  // copie ANONYME sur le serveur (SQL-37) : ni agent, ni constat, ni contrevenant ; envoyée plus tard si hors connexion
  const q=JSON.parse(localStorage.getItem(K_LOGQ)||'[]');
  // CHECK de SQL-37 : infraction en [a-z0-9_] ; les infractions tirées d'un modèle (« m|rgp|Famille ») sont envoyées comme « modele »
  const inf=/^[a-z0-9_]{1,40}$/.test(e.infraction||'')?e.infraction:e.infraction?'modele':null;
  q.push({p_evenement:e.evenement,p_matiere:e.matiere||null,p_infraction:inf,p_minutes:e.minutes_depuis_creation===''?null:e.minutes_depuis_creation,p_photos:e.photos===''?null:Math.min(5,e.photos),
   p_signe:typeof e.signe==='boolean'?e.signe:null,p_zoom:typeof e.zoom_plaque==='boolean'?e.zoom_plaque:null,p_plaque:e.resultat||null,p_plaque_gardee:typeof e.plaque_lue_conservee==='boolean'?e.plaque_lue_conservee:null});
  while(q.length>500)q.shift();localStorage.setItem(K_LOGQ,JSON.stringify(q));envoyerJournal();
 }catch(e){}
}
let ENVOI=false;
async function envoyerJournal(){
 if(ENVOI||!navigator.onLine)return;ENVOI=true;
 try{let q=JSON.parse(localStorage.getItem(K_LOGQ)||'[]');
  while(q.length){const x=Object.assign({},q[0]);if(x.p_infraction&&!/^[a-z0-9_]{1,40}$/.test(x.p_infraction))x.p_infraction='modele'; // anciennes lignes en file
   const {error}=await sb.rpc('appsac_journal_usage_ajouter',x);
   // ligne refusée par un contrôle de la base (23514, 22P02…) : écartée, sinon elle bloquerait toutes les suivantes
   if(error){if(/^(23|22)/.test(String(error.code||'')))q.shift();else break}else q.shift();localStorage.setItem(K_LOGQ,JSON.stringify(q))}
 }catch(e){}finally{ENVOI=false}
}
function exportJournal(){
 let l=[];try{l=JSON.parse(localStorage.getItem(K_LOG)||'[]')}catch(e){}
 if(!l.length){toast('Journal vide');return}
 if(!window.XLSX){toast('Bibliothèque Excel non chargée');return}
 const par={};l.forEach(e=>{par[e.evenement]=(par[e.evenement]||0)+1});
 const words=l.filter(e=>e.evenement==='word_produit'&&e.minutes_depuis_creation!=='');
 const moy=words.length?Math.round(words.reduce((a,e)=>a+e.minutes_depuis_creation,0)/words.length*10)/10:'';
 const lus=l.filter(e=>e.evenement==='plaque_lue'),ok=l.filter(e=>e.evenement==='word_produit'&&e.plaque_lue_conservee===true).length,ko=l.filter(e=>e.evenement==='word_produit'&&e.plaque_lue_conservee===false).length;
 const syn=[['Période',`${fr(l[0].quand.slice(0,10))} → ${fr(l[l.length-1].quand.slice(0,10))}`],['Constats commencés',par.constat_cree||0],['Word produits',par.word_produit||0],['Durée moyenne création → Word (min)',moy],
  ['Lectures de plaque lancées',lus.length],['Plaques proposées',lus.filter(e=>e.resultat==='proposee').length],['Plaques lues gardées telles quelles dans le Word',ok],['Plaques lues puis corrigées',ko],['Exports Excel',par.excel_exporte||0]];
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Indicateur','Valeur'],...syn]),'Synthèse');XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(l),'Journal');
 sauver([{blob:new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:MIME.xlsx}),nom:`journal-redaction-${today()}.xlsx`,dossier:'appsac-exports'}]);
}
const saveCfg=()=>{try{localStorage.setItem(K_CFG,JSON.stringify(CFG))}catch(e){}};
const lastBinome=()=>{try{return localStorage.getItem(K_BIN)||''}catch(e){return ''}};
/* Binôme d'après le PLANNING publié pour la date du constat (config plan_sem_*, même lecture que agent.html) : le collègue de
 * l'équipe de l'agent ce jour-là. Proposé par défaut, jamais imposé ; sans équipe de deux ou sans correspondance : rien. */
let PLAN_SEM=[];
const nrmNom=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
async function chargerPlanning(){try{const r=await sb.from('config').select('cle,valeur').like('cle','plan_sem_%');PLAN_SEM=((r&&r.data)||[]).map(x=>{try{return JSON.parse(x.valeur)}catch(e){return null}}).filter(v=>v&&v.jours)}catch(e){PLAN_SEM=[]}}
function binomePlanning(iso){
 const moi=nrmNom(PROFIL.prenom);if(!moi||!iso)return '';
 for(const w of PLAN_SEM)for(const j of (w.jours||[])){if(j.date!==iso)continue;
  for(const e of (j.equipes||[])){const ags=e.agents||[];if(!ags.some(a=>nrmNom(a)===moi))continue;
   const autres=ags.filter(a=>nrmNom(a)!==moi);if(autres.length!==1)return '';
   const pre=nrmNom(autres[0]);return AGENTS.find(n=>nrmNom(n).split(' ')[0]===pre)||''}}
 return '';
}
/* Défaut : choix de binôme fait aujourd'hui dans l'appli (s'il y en a un) > planning de la date > dernier binôme (aujourd'hui seulement). */
const binomeDefaut=iso=>{const t=iso===today();return (t&&binomeDuJour())||binomePlanning(iso)||(t?lastBinome():'')};
const binomeDuJour=()=>{try{const p=localStorage.getItem('agent_partenaire');return p&&p!=='seul'?p:''}catch(e){return ''}};
const initialesDe=n=>String(n||'').split(/[\s-]+/).filter(Boolean).map(w=>w[0].toUpperCase()).join('').slice(0,3);

/* ── Numérotation (règles de Martin) ──
   Stationnement : code agent + n° d'ordre de l'année   ex. 7239 (agent 7, 239e constat)
   RGP           : initiales/n°/année sur 2 chiffres     ex. MN/27/26
   Environnement : ENV/initiales/n° sur 3 chiffres/année ex. ENV/MN/027/2026 */
function formatNumero(mat,n,iso,cfg){
 cfg=cfg||CFG;
 const y=(iso||today()).slice(0,4), ini=cfg.initiales||initialesDe(MOI);
 if(mat==='statio') return (cfg.codeStatio||'?')+String(n).padStart(3,'0');
 if(mat==='rgp') return `${ini}/${n}/${y.slice(2)}`;
 return `ENV/${ini}/${String(n).padStart(3,'0')}/${y}`;
}

/* ── État ── */
const params=new URLSearchParams(location.search);
const RC=(c=>Object.assign({},c,{rgpEnv:!!c.rgpEnv&&!!(window.REDAC_ACCES&&window.REDAC_ACCES.rgpEnv)}))(window.REDAC_CFG||{rgpEnv:true,ordinateurSeul:false}); // réglages de mise à disposition (redaction-config.js) ; RGP / Environnement seulement pour les agents ayant la permission « redaction_rgp_env » (SQL-38)
const DEPUIS_SIG=RC.rgpEnv&&params.get('depuis')==='signalement';
let prefill=null; try{prefill=JSON.parse(sessionStorage.getItem('appsac-redac-prefill')||'null');sessionStorage.removeItem('appsac-redac-prefill')}catch(e){}
let S={view:DEPUIS_SIG?'matiere':'redac',step:0,d:null,geo:null};

const blank=mat=>{
 const b=binomeDefaut(today());
 return {id:Date.now(),mat,type:'',cible:'',depuisSignalement:DEPUIS_SIG,agent2:AGENTS.includes(b)?b:'',agent2Auto:AGENTS.includes(b),abs2:false,date:today(),heure:nowT(),
  plaque:'',marque:'',ville:'Tournai',rue:prefill&&prefill.addr||'',qual:'à proximité du n°',num:'',
  pNom:'',pPrenom:'',pDepuis:'',pAdresse:'',docDesc:'',pCiv:'',pNaiss:'',pVille:'',pRN:'',pRue:'',pNumA:'',extra:{},modele:'',constatModele:'',rensModele:'',texteRelu:false,depNature:'',docType:'',docSac:'',docPosSac:'',docEndroit:'',sansDocument:false,constatBase:'',constatAuto:'',nbSacC:'1',nbCarton:'1',nbSacCam:'1',encCam:'',encType:'',nbSacNC:'0',nbPMC:'0',encombrants:false,docs:[{type:'',sac:'',pos:'',endroit:''}],megLieu:'',megCendrier:'',megRamasse:'',megAttitude:'',megDiscussion:'',conf:{},photos:[],constatLibre:'',complement:'',cloture:today(),numero:''};
};
/* Dépôts (sacs, cartons, dépôts sauvages… : Martin, 14/12) : étape « Dépôt » pour décrire le dépôt et le document
 * personnel trouvé ; photo générale + photo du document à désigner. Les mégots n'en ont pas besoin. */
const RE_DEPOT=/\bsacs?\b|carton|d[ée]p[ôo]t|d[ée]chet|encombrant|immondice|ordure|poubelle|conteneur|versage|abandon/i;
/* Modèles « sac C » (sac règlementaire « Ville de Tournai » déposé hors horaires), identiques pour personne physique et entreprise :
 * reconnus à la phrase d'ouverture du modèle, pas au nom du fichier (chaque agent peut nommer le sien autrement). */
const SAC_C_RE=/le\s+d[ée]p[ôo]t\s+d[’']un\s+sac\s+(r[èée]gl?ementaire)\s*«\s*Ville\s+de\s+Tournai\s*»/i;
/* Le 1er groupe garde une précision éventuelle du modèle (« au nom d’un ancien locataire » : modèles locataire / propriétaire). */
const DOC_SAC_RE=/Un\s+document\s+personnel((?:\s+(?:au\s+nom|appartenant)\s+[^.]*?)?)\s+a\s+(?:été\s+)?retrouvé\s+(dans\s+le|au\s+sein\s+du)\s+dépôt(?:\s+(?:de|du)\s+[^.]*)?\s*\./i;
/* Modèles « carton » : même base que le sac C (formulaire du dépôt, documents), avec en plus le nombre de cartons (Piet, 28/12). */
const CARTON_RE=/le\s+d[ée]p[ôo]t\s+d[’']un\s+carton(\s+non\s+r[èée]gl?ementaire)?/i;
/* Modèle « BAV caméra » (bulle à verre filmée : « …nous avons constaté qu'une personne déposait un sac sur le domaine public… ») : étape Dépôt = nombre de sacs / encombrants + plaque du véhicule (Piet, 28/12). */
const CAM_RE=/qu[’']une\s+personne\s+déposait\s+(.+?)\s+sur\s+le\s+domaine\s+public/i;
/* Modèles « BAV simple » (« …le dépôt de quatre sacs … sur le domaine public/au pied de la bulle à verre. Un document personnel a été retrouvé dans le dépôt. ») : même formulaire que le sac C, avec sacs conformes, non conformes, cartons, encombrants et documents (Piet, 28/12). */
const BAV_RE=/(le\s+dépôt\s+)(?:de\s+|d[’'])(.+?)(\s+sur\s+le\s+domaine\s+public)/i;
/* Modèles « cimetière » (« …nous avons constaté la présence de plusieurs sacs non conformes au sein du container en question. Un document personnel a été retrouvé dans le dépôt. ») : même logique que le BAV simple (Piet, 28/12). */
const CIM_RE=/(la\s+présence\s+)(?:de\s+|d[’'])(.+?)(\s+au\s+sein\s+du\s+container)/i;
/* Modèles « poubelle publique » (« …le dépôt d'un sac au sein d'une poubelle publique. Un document personnel a été retrouvé dans le dépôt. ») : même formulaire que le BAV simple (Piet, 28/12). */
const PUB_RE=/(le\s+dépôt\s+)(?:de\s+|d[’'])(.+?)(\s+au\s+sein\s+d[’']une\s+poubelle\s+publique)/i;
/* Modèles « sac non règlementaire » (« …le dépôt d’un sac non règlementaire. Un document personnel au nom d’un ancien locataire a été retrouvé dans le dépôt. Raison pour laquelle… ») : même formulaire que le BAV simple (Piet, 28/12). */
const SNC_RE=/(le\s+dépôt\s+)d[’'](un\s+sac\s+non\s+r[èée]gl?ementaire)()(?=\s*[.,]|\s+par\s+rapport|\s+sur\s|\s+au\s)/i;
/* Modèles « dépôt sauvage » (environnement) : « …constaté un dépôt sauvage [composé d’un sac non conforme]. Un document personnel a été retrouvé au sein du dépôt. » : même formulaire que le BAV simple, libellés « conformes / non conformes » ; « composé de … » est remplacé ou ajouté (Piet, 28/12). */
const ENV_RE=/(un\s+dépôt\s+sauvage)(?:\s+composé\s+(?:de\s+|d[’']).+?)?()(?=\s*\.)/i;
/* Modèles « sac poubelle à destination de PMC non règlementaire » : même formulaire que le sac C, avec les sacs PMC comme sujet principal (Piet, 28/12). */
const PMC_RE=/(le\s+dépôt\s+)d[’'](un\s+sac\s+poubelle\s+à\s+destination\s+de\s+PMC\s+non\s+r[èée]gl?ementaire)/i;
const kindDeTexte=t=>SAC_C_RE.test(t)?'sac':CARTON_RE.test(t)?'carton':CAM_RE.test(t)?'cam':(BAV_RE.test(t)&&DOC_SAC_RE.test(t)&&/bulle\s+à\s+verre/i.test(t))?'bav':(CIM_RE.test(t)&&DOC_SAC_RE.test(t))?'cim':(PUB_RE.test(t)&&DOC_SAC_RE.test(t))?'pub':(SNC_RE.test(t)&&DOC_SAC_RE.test(t))?'snc':(ENV_RE.test(t)&&DOC_SAC_RE.test(t))?'env':(PMC_RE.test(t)&&DOC_SAC_RE.test(t))?'pmc':'';
const kindDepot=d=>{if(d.mat==='statio'||estMegot(d))return '';return kindDeTexte(d.constatBase||d.constatModele||'')};
const estSacC=d=>{const k=kindDepot(d);return k==='sac'||k==='carton'||k==='bav'||k==='cim'||k==='pub'||k==='snc'||k==='env'||k==='pmc'}; // « sac C », « carton » ou « BAV simple » : formulaire commun
const estBav=d=>{const k=kindDepot(d);return k==='bav'||k==='cim'||k==='pub'||k==='snc'||k==='env'}; // BAV simple et cimetière : même formulaire
const estPmc=d=>kindDepot(d)==='pmc';
const estCim=d=>kindDepot(d)==='cim';
const estCam=d=>kindDepot(d)==='cam';
const estCarton=d=>kindDepot(d)==='carton';
const minNb=(k,d)=>k==='nbSacNC'||(k==='nbPMC'&&!estPmc(d))||k==='nbSacCam'||(k==='nbSacC'&&(estCarton(d)||estBav(d)))||(k==='nbCarton'&&estBav(d))?0:1;
const estDepot=d=>{if(d.mat==='statio'||estMegot(d)||estCam(d))return false;if(estSacC(d))return true;const i=infD(d)||{};return RE_DEPOT.test([i.titre,i.sous,d.modele].join(' '))};
const ROLES_PH=[['','—'],['generale','Vue générale'],['document','Document personnel'],['detail','Détail'],['autre','Autre']];
const rolePh=(d,p,k)=>p.role!=null&&p.role!==''?p.role:d.depuisSignalement&&k<2?(k?'document':'generale'):'';
/* Mégots (Martin, 14/12) : endroit (avaloir ou voie publique : cela change l'infraction), cendrier portatif remis,
 * mégot ramassé, attitude et faits marquants de la discussion. Le choix de l'infraction reste celui de l'agent. */
const RE_MEGOT=/m[ée]gots?/i;
const estMegot=d=>{if(d.mat==='statio')return false;const i=infD(d)||{};return RE_MEGOT.test([i.titre,i.sous,d.modele,d.type].join(' '))};
const MEG_LIEUX=[['voie','Sur la voie publique (rue, trottoir…)'],['avaloir','Dans un avaloir'],['autre','Autre endroit']];
const ouiNon=(k,v,lab)=>`<div class="f"><label for="${k}">${lab}</label><select id="${k}" data-k="${k}"><option value=""></option><option value="oui" ${v==='oui'?'selected':''}>Oui</option><option value="non" ${v==='non'?'selected':''}>Non</option></select></div>`;
function steps(d){
 const base=['Photos','Agents','Faits','Lieu'];
 if(estDepot(d)||estCam(d)) base.push('Dépôt');
 else if(estMegot(d)) base.push('Mégot');
 if(d.mat!=='statio') base.push('Personne');
 return base.concat(['Constatations','Aperçu']);
}

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)}
function go(v,extra){Object.assign(S,{view:v,confirmDel:''},extra||{});render();window.scrollTo(0,0)}
const hm=t=>{const x=new Date(t);return `${pad(x.getHours())}:${pad(x.getMinutes())}`};

/* ── Constat en cours : mémorisé à chaque saisie (voir K_ENCOURS) ── */
let T_MEMO=null;
function memoEnCours(){
 clearTimeout(T_MEMO);T_MEMO=null;
 const d=S.d;if(!d||!['wizard','infraction','variante'].includes(S.view))return;
 if(!d.type&&!(d.photos||[]).length)return; // constat à peine ouvert : rien à reprendre
 const x=drafts.find(y=>y.id===d.id);
 if(x&&JSON.stringify(x)===JSON.stringify(d)){if(ENCOURS&&ENCOURS.d&&ENCOURS.d.id===d.id)oublierEnCours();return}
 ENCOURS={d:clone(d),view:S.view,step:S.step,fam:S.fam||'',quand:Date.now()};
 try{localStorage.setItem(K_ENCOURS,JSON.stringify(ENCOURS))}catch(e){}
}
const memoBientot=()=>{clearTimeout(T_MEMO);T_MEMO=setTimeout(memoEnCours,400)};
function oublierEnCours(){ENCOURS=null;try{localStorage.removeItem(K_ENCOURS)}catch(e){}}
function reprendreEnCours(){
 if(!ENCOURS||!ENCOURS.d)return;const d=clone(ENCOURS.d),v=ENCOURS.view==='wizard'?'wizard':d.type?'wizard':'infraction';
 go(v,{d,step:v==='wizard'?Math.min(ENCOURS.step||0,steps(d).length-1):0,fam:ENCOURS.fam||'',geo:null});toast('Constat repris là où vous l\'aviez laissé');
}
/* Photos d'un brouillon supprimé : effacées de l'appareil si aucun autre constat ne les utilise. */
async function oterPhotosOrphelines(d){
 if(!window.AppSacWord)return;const gardees=new Set();
 drafts.concat(ENCOURS&&ENCOURS.d?[ENCOURS.d]:[],S.d?[S.d]:[]).forEach(x=>(x.photos||[]).forEach(p=>p.hash&&gardees.add(p.hash)));
 for(const p of (d.photos||[]))if(p.hash&&!gardees.has(p.hash)){try{await AppSacWord.Stock.oter('photos',uid+'|'+p.hash)}catch(e){}}
}

/* ── Rappel du second passage. L'appli doit rester ouverte (ou être rouverte) : un site web ne peut pas
 * sonner téléphone verrouillé sans serveur. Le rappel s'affiche dès le retour dans l'appli s'il est passé. ── */
const rappelDe=id=>RAPPELS.find(r=>r.id===id);
function planifierRappel(d){
 let dep=Date.now();const p=d.photos&&d.photos[0];
 if(p&&p.date&&p.heure){const t=new Date(`${p.date}T${p.heure}:00`).getTime();if(t&&t<=Date.now()&&Date.now()-t<3600000)dep=t}
 const due=Math.max(dep+RAPPEL_MIN*60000,Date.now()+30000);
 RAPPELS=RAPPELS.filter(r=>r.id!==d.id);RAPPELS.push({id:d.id,due,fait:false});saveRappels();
 try{if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch(e){}
 // notification système (Android) : passe par le service worker de l'appli, enregistré ici s'il ne l'est pas encore
 try{if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(r=>r||navigator.serviceWorker.register('sw.js')).catch(()=>{})}catch(e){}
 armerRappels();return due;
}
function annulerRappel(id){RAPPELS=RAPPELS.filter(r=>r.id!==id);saveRappels();armerRappels()}
let T_RAPPEL=null;
function armerRappels(){clearTimeout(T_RAPPEL);const n=RAPPELS.filter(r=>!r.fait).sort((a,b)=>a.due-b.due)[0];if(n)T_RAPPEL=setTimeout(verifierRappels,Math.max(1000,Math.min(n.due-Date.now(),60000)))}
function constatDe(id){id=+id;if(S.d&&S.d.id===id)return S.d;if(ENCOURS&&ENCOURS.d&&ENCOURS.d.id===id)return ENCOURS.d;return drafts.find(x=>x.id===id)||null}
const lieuTxt=d=>[[d.rue,d.num].filter(Boolean).join(' '),d.ville].filter(Boolean).join(', ');
const resumeRappel=d=>[titreD(d),lieuTxt(d)||'adresse à compléter',d.plaque?plaqueD(d):''].filter(Boolean).join(' · ');
async function verifierRappels(){
 const now=Date.now();let neuf=false;
 for(const r of RAPPELS){if(r.fait||r.due>now)continue;r.fait=true;neuf=true;const d=constatDe(r.id);if(!d||d.heure2)continue;
  try{if('Notification' in window&&Notification.permission==='granted'){const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
   const o={body:resumeRappel(d),tag:'p2-'+r.id,renotify:true,requireInteraction:true,icon:'icon-192.png',data:{url:'redaction.html?rappel='+r.id}};
   if(reg)await reg.showNotification('Second passage à faire',o);else new Notification('Second passage à faire',o)}}catch(e){}
  try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}
 }
 if(neuf){saveRappels();render()}
 armerRappels();
}
function bandeauxRappel(){
 return RAPPELS.filter(r=>r.fait&&!r.vu).map(r=>{const d=constatDe(r.id);if(!d||d.heure2)return '';const ici=S.view==='wizard'&&S.d&&S.d.id===r.id;
  return `<div class="note n-warn" role="alert" style="margin:10px 14px 0;display:flex;gap:8px;align-items:center"><div style="flex:1">⏰ <b>Second passage à faire</b> (${RAPPEL_MIN} min écoulées)<br>${esc(resumeRappel(d))}</div><button class="btn bp" style="flex:0 0 auto;min-height:38px" data-rappelopen="${esc(r.id)}">${ici?'Noter l\'heure':'Ouvrir'}</button><button class="btn bs2" style="flex:0 0 auto;min-height:38px" data-rappelvu="${esc(r.id)}">OK</button></div>`}).join('');
}
function ouvrirConstat(id,etape){
 id=+id;let d=null;
 if(S.d&&S.d.id===id)d=S.d;else if(ENCOURS&&ENCOURS.d&&ENCOURS.d.id===id)d=clone(ENCOURS.d);else{const x=drafts.find(y=>y.id===id);if(x)d=clone(x)}
 if(!d){toast('Constat introuvable sur cet appareil');return}
 const ST=steps(d),k=etape?ST.indexOf(etape):-1;go('wizard',{d,step:k>=0?k:ST.length-1,geo:null});
}

/* ── Photo principale (Martin, 18/12 : « dans tous les cas ») : date, heure et lieu des faits en sont repris.
 * Lieu : position GPS enregistrée dans la photo ; à défaut, pour une photo qui vient d'être prise, position de
 * l'appareil. Seules les coordonnées partent vers le service d'adresse (OpenStreetMap), jamais la photo. ── */
function positionAppareil(){return new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('indisponible'));navigator.geolocation.getCurrentPosition(p=>res({lat:p.coords.latitude,lon:p.coords.longitude}),rej,{enableHighAccuracy:true,timeout:15000,maximumAge:30000})})}
async function adresseDe(lat,lon){
 const r=await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${(+lat).toFixed(6)}&lon=${(+lon).toFixed(6)}&format=json&accept-language=fr&zoom=18`);
 const a=(await r.json()).address||{};return {rue:a.road||a.pedestrian||a.footway||a.square||'',num:a.house_number||'',ville:a.village||a.suburb||a.town||a.city||''};
}
const villeConnue=v=>VILLES.find(x=>x.toLowerCase()===String(v||'').toLowerCase());
async function appliquerPhotoPrincipale(d){
 const p=d.photos&&d.photos[0];if(!p)return;const dits=[];
 if(p.date&&p.heure){d.date=p.date;d.heure=p.heure;dits.push('date et heure')}
 let pos=p.lat!=null&&p.lon!=null?{lat:p.lat,lon:p.lon,src:'photo'}:null;
 if(!pos&&p.recente){try{pos=Object.assign(await positionAppareil(),{src:'appareil'})}catch(e){}}
 if(pos){try{const a=await adresseDe(pos.lat,pos.lon);
   if(a.rue){d.rue=a.rue;d.num=a.num||'';const v=villeConnue(a.ville);if(v)d.ville=v;d.lieuSource=pos.src;dits.push('lieu')}}
  catch(e){d.lieuSource='';if(S.d===d)toast('Service d\'adresse injoignable : saisissez le lieu')}}
 else d.lieuSource='';
 if(S.d===d&&S.view==='wizard'){render();memoEnCours()}
 if(dits.length&&S.d===d)toast(`${cap(dits.join(' et '))} repris de la photo principale : vérifiez`);
}

/* ── Enregistrement des fichiers (Martin, 18/12 : proposer le chemin) : sur PC (Chrome, Edge), la fenêtre
 * « Enregistrer sous » s'ouvre dans le dernier dossier utilisé. Sinon (téléphone, Firefox, Safari) : téléchargement. ── */
const PICKER=typeof window.showSaveFilePicker==='function';
const MIME={docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',zip:'application/zip',jpg:'image/jpeg',png:'image/png',txt:'text/plain'};
async function enregistrerSous(f){
 if(!PICKER){telecharger(f.blob,f.nom);return 'telecharge'}
 const ext=(f.nom.match(/\.([a-z0-9]+)$/i)||[])[1]||'';
 try{
  const h=await window.showSaveFilePicker({id:f.dossier||'appsac-redaction',suggestedName:f.nom,types:MIME[ext.toLowerCase()]?[{description:ext.toUpperCase(),accept:{[MIME[ext.toLowerCase()]]:['.'+ext.toLowerCase()]}}]:undefined});
  const w=await h.createWritable();await w.write(f.blob);await w.close();toast(`Enregistré : ${h.name}`);return 'ok';
 }catch(e){if(e&&e.name==='AbortError')return 'annule';if(e&&(e.name==='SecurityError'||e.name==='NotAllowedError'))return 'geste';telecharger(f.blob,f.nom);return 'telecharge'}
}
/* Plusieurs fichiers, ou fenêtre refusée faute de clic récent : une petite fenêtre propose « Enregistrer sous… » pour chacun. */
async function sauver(fichiers){
 const reste=[];
 for(const [k,f] of fichiers.entries()){if(k===0){const r=await enregistrerSous(f);if(r==='geste')reste.push(f)}else reste.push(f)}
 if(!reste.length)return;
 if(!PICKER){reste.forEach((f,k)=>setTimeout(()=>telecharger(f.blob,f.nom),600*k));return}
 const ov=document.createElement('div');ov.id='savebox';ov.style.cssText='position:fixed;inset:0;background:rgba(10,20,35,.6);z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px';
 ov.innerHTML=`<div class="card" style="max-width:440px;width:100%"><div style="font-weight:800;font-size:15px;margin-bottom:6px">Fichier(s) prêt(s)</div><p class="lead">Choisissez où enregistrer chaque fichier.</p>${reste.map((f,k)=>`<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><div style="flex:1;font-size:13px;word-break:break-all">${esc(f.nom)}</div><button class="btn bp" style="flex:0 0 auto" data-sv="${k}">Enregistrer sous…</button></div>`).join('')}<button class="btn bs2" id="svclose" style="width:100%;margin-top:14px">Fermer</button></div>`;
 document.body.appendChild(ov);
 ov.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
  if(b.id==='svclose'){ov.remove();return}
  const f=reste[+b.dataset.sv];const r=await enregistrerSous(f);if(r==='ok'||r==='telecharge'){b.textContent='Enregistré ✓';b.disabled=true;if([...ov.querySelectorAll('[data-sv]')].every(x=>x.disabled))setTimeout(()=>ov.remove(),700)}});
}

/* ── Import RN / DIV / BCE depuis une capture d'écran (Martin, 18/12) : lecture sur l'appareil (import-capture.js),
 * proposition champ par champ, rien n'est appliqué sans clic. La capture n'est pas gardée. ── */
const URL_BCE='https://economie.fgov.be/fr/themes/entreprises/banque-carrefour-des/services-pour-tous/consultation-et-recherche-de/banque-carrefour-des';
const LIB_IMP=[['pCiv','Civilité'],['pNom','Nom'],['pPrenom','Prénom'],['pNaiss','Date de naissance'],['pRN','N° de registre national'],['pRue','Rue'],['pNumA','N°'],['pVille','Code postal et localité'],['plaque','Immatriculation'],['marque','Marque'],['bceNum','N° d\'entreprise'],['bceNom','Dénomination'],['pDepuis','Domicilié à cette adresse depuis le']];
/* Mineurs (Piet, 28/12) : l'import capture / photo existe aussi pour chaque titulaire de l'autorité parentale (papa, maman). Les valeurs lues
 * vont dans les champs « autorité parentale » du modèle (champs supplémentaires), reconnus à leur nom (civilité, nom, prénom, naissance, registre national, adresse, localité). */
const PAR_RE={papa:/papa|p[eè]re/i,maman:/maman|m[eè]re/i};
/* Champs sans « Papa » / « Maman » dans leur nom (date de naissance, registre national) : sans chiffre final = papa, « 1 » final = maman (modèles de Piet). */
const parDe=c=>{const n=normC(c);if(PAR_RE.papa.test(n))return'papa';if(PAR_RE.maman.test(n))return'maman';
 const m=/(tit de laut|autorite parentale)(?: par)?\s*(\d*)\s*$/.exec(n);return m?(m[2]==='1'?'maman':m[2]===''?'papa':''):''};
function roleParent(c){const n=normC(c);
 if(/civil/.test(n))return'pCiv';if(/naiss/.test(n))return/\bjour\b/.test(n)?'pNaissJ':/\bmois\b/.test(n)?'pNaissM':/\bannee\b/.test(n)?'pNaissA':'pNaiss';if(/registre|\brn\b|r n/.test(n))return'pRN';
 if(/prenom/.test(n))return'pPrenom';if(/ville|localite|commune|code postal|\bcp\b/.test(n))return'pVille';if(/adresse|\brue\b/.test(n))return'pRue';if(/\bnom\b/.test(n))return'pNom';return''}
const LIB_PAR=['pCiv','pNom','pPrenom','pNaiss','pRN','pRue','pNumA','pVille'];
/* Autorité parentale : même saisie que la personne identifiée (civilité, date de naissance en un seul champ, nom, prénom, registre national) ;
 * l'appli répartit ensuite dans les champs du modèle (jour / mois / année séparés). Valeurs gardées dans d.par[papa|maman]. */
const ROLES_PAR=[['pCiv','civ'],['pNom','nom'],['pPrenom','prenom'],['pNaiss','naiss'],['pRN','rn']];
const extrasPar=d=>((infD(d)||{}).champs||[]).filter(x=>!CHAMPS_CONNUS.has(x));
const champsPar=(d,g)=>extrasPar(d).filter(c=>parDe(c)===g);
function parGet(d,g,r){
 if(d.par&&d.par[g]&&r in d.par[g])return d.par[g][r];
 const ex=d.extra||{},fs=champsPar(d,g),f=k=>fs.find(c=>roleParent(c)===k);
 if(r==='naiss'){const J=ex[f('pNaissJ')]||'',M=ex[f('pNaissM')]||'',A=ex[f('pNaissA')]||'';return J&&M&&A?`${A}-${M}-${J}`:''}
 const k={civ:'pCiv',nom:'pNom',prenom:'pPrenom',rn:'pRN'}[r];return k&&f(k)?(ex[f(k)]||''):'';
}
function parSync(d,g){
 const ex=Object.assign({},d.extra),v=r=>(d.par&&d.par[g]&&d.par[g][r])||'';
 for(const f of champsPar(d,g)){const r=roleParent(f);
  if(r==='pCiv')ex[f]=v('civ');else if(r==='pNom')ex[f]=v('nom');else if(r==='pPrenom')ex[f]=v('prenom');else if(r==='pRN')ex[f]=v('rn');
  else if(/^pNaiss[JMA]$/.test(r)){const [y,m,j]=v('naiss').split('-');ex[f]=(r==='pNaissJ'?j:r==='pNaissM'?m:y)||''}
  else if(r==='pNaiss')ex[f]=v('naiss')?fr(v('naiss')):''}
 d.extra=ex;
}
function parSet(d,g,r,val){d.par=Object.assign({},d.par);d.par[g]=Object.assign({civ:parGet(d,g,'civ'),nom:parGet(d,g,'nom'),prenom:parGet(d,g,'prenom'),naiss:parGet(d,g,'naiss'),rn:parGet(d,g,'rn')},d.par[g]);d.par[g][r]=val;parSync(d,g)}
function appliquerImportParent(d,c,ks,grp,extras){
 const val=k=>String(c[k]||'').trim();
 for(const [k,r] of ROLES_PAR)if(ks.includes(k)&&val(k))parSet(d,grp,r,val(k));
 // champs « adresse » éventuels du modèle (rue + n°, localité), sans bloc structuré
 const ex=Object.assign({},d.extra);
 for(const f of extras.filter(x=>parDe(x)===grp)){const r=roleParent(f);
  if(r==='pRue'&&(ks.includes('pRue')||ks.includes('pNumA')))ex[f]=[ks.includes('pRue')?val('pRue'):'',ks.includes('pNumA')?val('pNumA'):''].filter(Boolean).join(' ');
  else if(r==='pVille'&&ks.includes('pVille')&&val('pVille'))ex[f]=val('pVille')}
 d.extra=Object.assign({},d.extra,ex);
}
/* Bloc de saisie d'un parent : même présentation que la personne identifiée. */
function blocParent(d,g){
 const fs=champsPar(d,g),has=k=>fs.some(c=>{const r=roleParent(c);return k==='pNaiss'?/^pNaiss/.test(r):r===k});
 const L=g==='papa'?'Papa':'Maman',id=r=>`pg_${g}_${r}`,v=r=>esc(parGet(d,g,r)),att=r=>`data-pg="${g}|${r}"`;
 return `<button class="fill" data-impgrp="${g}" style="border-color:var(--blue);color:var(--blue);margin-top:10px">Importer depuis une capture ou une photo : ${g==='papa'?'papa':'maman'}</button>
  <div class="lbl" style="margin-top:6px">Autorité parentale : ${L}</div>
  ${has('pCiv')||has('pNaiss')?`<div class="row">${has('pCiv')?`<div class="f" style="flex:0 0 34%"><label for="${id('civ')}">Civilité</label><select id="${id('civ')}" ${att('civ')}><option value=""></option>${['Madame','Monsieur'].map(c=>`<option ${parGet(d,g,'civ')===c?'selected':''}>${c}</option>`).join('')}</select></div>`:''}${has('pNaiss')?`<div class="f"><label for="${id('naiss')}">Date de naissance</label><input type="date" id="${id('naiss')}" ${att('naiss')} value="${v('naiss')}"></div>`:''}</div>`:''}
  ${has('pNom')||has('pPrenom')?`<div class="row">${has('pNom')?`<div class="f"><label for="${id('nom')}">Nom</label><input type="text" id="${id('nom')}" ${att('nom')} value="${v('nom')}"></div>`:''}${has('pPrenom')?`<div class="f"><label for="${id('prenom')}">Prénom</label><input type="text" id="${id('prenom')}" ${att('prenom')} value="${v('prenom')}"></div>`:''}</div>`:''}
  ${has('pRN')?`<div class="f"><label for="${id('rn')}">N° de registre national</label><input type="text" id="${id('rn')}" ${att('rn')} value="${v('rn')}" inputmode="numeric"></div>`:''}`;
}
function ouvrirImport(grp){
 if(!window.AppSacImport){toast('Module d\'import non chargé');return}
 const d=S.d;const LIBS=grp?LIB_IMP.filter(([k])=>LIB_PAR.includes(k)):LIB_IMP;const ov=document.createElement('div');ov.id='impbox';ov.style.cssText='position:fixed;inset:0;background:rgba(10,20,35,.6);z-index:9998;display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow:auto';
 ov.innerHTML=`<div class="card" style="max-width:520px;width:100%"><div style="font-weight:800;font-size:15px">Importer depuis une capture d'écran${grp?' : '+(grp==='papa'?'papa':'maman')+' (autorité parentale)':''}</div>
  <p class="lead" style="margin-top:4px">Registre national, DIV, BCE, carte d'identité, titre de séjour ou permis de conduire. Pour une carte, prenez le <b>recto et le verso</b> (la bande de caractères du verso est contrôlée par ses chiffres de contrôle) et choisissez les deux photos ensemble. Sur PC : faites la capture (Windows + Maj + S) puis <b>collez-la ici (Ctrl + V)</b>, ou choisissez le fichier. La lecture se fait sur cet appareil ; la capture n'est ni envoyée ni gardée.</p>
  <label class="fill" for="impf" style="display:flex;align-items:center;justify-content:center;gap:8px;border-color:var(--blue);color:var(--blue)">Choisir une ou plusieurs captures</label><input type="file" id="impf" accept="image/*" multiple style="display:none">
  ${(d.photos||[]).some(p=>p.hash)?`<div class="lbl" style="margin-top:8px">Ou une photo déjà prise pour ce constat (ex. carte d'identité)</div><div style="display:flex;gap:6px;flex-wrap:wrap">${d.photos.map((p,k)=>p.hash?`<label style="display:flex;flex-direction:column;align-items:center;font-size:11px"><img src="${esc(thumbOk(p.thumb)?p.thumb:'')}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:6px;border:1px solid var(--border)"><input type="checkbox" data-impph="${k}"></label>`:'').join('')}</div><button class="hbtn" id="impphotos" style="color:var(--blue);border-color:#C8D7EA;background:#fff;margin-top:6px">Lire les photos cochées</button>`:''}
  <div id="impres"></div><button class="btn bs2" id="impclose" style="width:100%;margin-top:10px">Fermer</button></div>`;
 document.body.appendChild(ov);
 const res=ov.querySelector('#impres');let champs={};
 const fermer=()=>{document.removeEventListener('paste',colle);ov.remove()};
 async function lire(blobs){
  if(!blobs.length)return;res.innerHTML='<div class="note n-info">Lecture en cours… <span id="impp"></span><br><span style="font-size:11.5px">La première fois, le module de lecture et le dictionnaire français se téléchargent (quelques Mo).</span></div>';
  try{const t=await AppSacImport.lireImages(blobs,x=>{const e=ov.querySelector('#impp');if(e)e.textContent=Math.round(x*100)+' %'});const a=AppSacImport.analyser(t);champs=a.champs;afficher(a,t)}
  catch(err){res.innerHTML=`<div class="note n-warn">Lecture impossible : ${esc(err&&err.message||err)}</div>`}
 }
 function afficher(a,t){
  const ks=LIBS.filter(([k])=>champs[k]);
  res.innerHTML=(ks.length?`<div class="lbl" style="margin-top:6px">Champs lus${a.type?' ('+({rn:'registre national',div:'DIV',bce:'BCE',carte:'carte ou permis'})[a.type]+')':''} : relisez, corrigez, cochez</div>
   ${ks.map(([k,l])=>{const cur=grp?'':(d[k]||'');const ok=true;return `<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><input type="checkbox" data-impk="${k}" ${ok?'checked':''} style="width:20px;height:20px;flex-shrink:0;accent-color:var(--green)" aria-label="Utiliser ${esc(l)}"><div style="flex:1"><label style="font-size:11.5px;font-weight:700" for="imp_${k}">${esc(l)}</label><input type="${k==='pNaiss'||k==='pDepuis'?'date':'text'}" id="imp_${k}" data-impv="${k}" value="${esc(champs[k])}" style="min-height:38px;padding:6px 10px;font-size:15px">${cur&&cur!==champs[k]?`<div style="font-size:11px;color:var(--orange)">Actuel : ${esc(cur)}</div>`:''}</div></div>`}).join('')}
   ${a.notes.map(n=>`<div class="note n-warn">${esc(n)}</div>`).join('')}
   <button class="btn bp" id="impok" style="width:100%;margin-top:6px">Utiliser les champs cochés</button>`
   :'<div class="note n-warn">Aucun champ reconnu. Recadrez la capture sur la fiche (nom, adresse, numéros) et réessayez, ou recopiez à la main.</div>')
   +`<details style="margin-top:8px"><summary style="font-size:12px;color:var(--muted);cursor:pointer">Texte lu (pour copier-coller)</summary><textarea readonly rows="6" style="font-size:12px;margin-top:6px">${esc(t)}</textarea></details>`;
 }
 function colle(e){const fs=[...(e.clipboardData&&e.clipboardData.files||[])].filter(f=>/^image\//.test(f.type));if(fs.length){e.preventDefault();lire(fs)}}
 document.addEventListener('paste',colle);
 ov.addEventListener('change',e=>{if(e.target.id==='impf')lire([...e.target.files])});
 ov.addEventListener('input',e=>{const k=e.target.dataset.impv;if(k){champs[k]=e.target.value;const c=ov.querySelector(`[data-impk="${k}"]`);if(c)c.checked=true}});
 ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
  if(b.id==='impclose')return fermer();
  if(b.id==='impphotos'){(async()=>{const ks=[...ov.querySelectorAll('[data-impph]:checked')].map(x=>+x.dataset.impph);const bl=[];for(const k of ks){const p=d.photos[k];const x=p&&p.hash&&await AppSacWord.Stock.lire('photos',uid+'|'+p.hash);if(x)bl.push(x)}if(!bl.length)return toast('Cochez une ou plusieurs photos');lire(bl)})();return}
  if(b.id==='impok'){const pris=[...ov.querySelectorAll('[data-impk]:checked')].map(x=>x.dataset.impk);if(grp)appliquerImportParent(d,champs,pris,grp,((infD(d)||{}).champs||[]).filter(x=>!CHAMPS_CONNUS.has(x)));else appliquerImport(d,champs,pris);fermer();render();memoEnCours();toast(`${pris.length} champ(s) repris de la capture : vérifiez`)}
 });
}
function appliquerImport(d,c,ks){
 const im=infD(d)||{},extras=(im.champs||[]).filter(x=>!CHAMPS_CONNUS.has(x));
 for(const k of ks){const v=String(c[k]||'').trim();if(!v)continue;
  if(k==='plaque'){d.plaque=plaqueNue(v);d.plaqueBrut=false}else d[k]=v;
 }
 // champs « entreprise » propres au modèle (Martin, 18/12) : remplis d'après l'import, sans écraser une saisie
 const ex=Object.assign({},d.extra);for(const c of extras){const g=devinerExtra(c,d);if(g&&!String(ex[c]||'').trim())ex[c]=g}d.extra=ex;
 // société : le même nom dans « Dénomination » et « Nom » (champs vides seulement ; Piet, 23/12)
 if(d.bceNum||estEntreprise(d)){const nm=String(d.bceNom||d.pNom||'').trim();if(nm){if(!String(d.bceNom||'').trim())d.bceNom=nm;if(!String(d.pNom||'').trim())d.pNom=nm}}
 if(!im.modele&&(ks.includes('pRue')||ks.includes('pVille')))d.pAdresse=[[d.pRue,d.pNumA].filter(Boolean).join(' '),d.pVille].filter(Boolean).join(', ');
}

/* ── Contrôles ── */
const PLAQ_WARN='Format non reconnu (belge 1-ABC-123, français AB-123-CD). Vérifiez, ou passez en « Brut » pour une plaque étrangère.';
const plaqueOk=(p,brut)=>brut||/^([1-9][A-Z]{3}\d{3}|[A-Z]{3}\d{3}|[A-Z]{2}\d{3}[A-Z]{2})$/.test(plaqueNue(p));

/* ── Photos : date EXIF, empreinte, vignette (tout sur l'appareil) ── */
async function exifDate(file){
 try{
  const buf=new DataView(await file.slice(0,262144).arrayBuffer());
  if(buf.getUint16(0)!==0xFFD8) return null;
  let o=2;
  while(o<buf.byteLength-4){
   const mk=buf.getUint16(o), len=buf.getUint16(o+2);
   if(mk===0xFFE1 && buf.getUint32(o+4)===0x45786966){
    const t=o+10, le=buf.getUint16(t)===0x4949;
    const u16=p=>buf.getUint16(p,le), u32=p=>buf.getUint32(p,le);
    const rd=(ifd,tag)=>{const n=u16(ifd);for(let i=0;i<n;i++){const e=ifd+2+i*12;if(u16(e)===tag)return e;}return null;};
    const ifd0=t+u32(t+4);
    const exPtr=rd(ifd0,0x8769); let e=null;
    if(exPtr){const exIfd=t+u32(exPtr+8); e=rd(exIfd,0x9003)||rd(exIfd,0x9004);}
    if(!e) e=rd(ifd0,0x0132);
    const r={};
    if(e){const off=t+u32(e+8); let s='';
     for(let i=0;i<19;i++) s+=String.fromCharCode(buf.getUint8(off+i));
     const m=s.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2})/);
     if(m){r.date=`${m[1]}-${m[2]}-${m[3]}`;r.heure=`${m[4]}:${m[5]}`}}
    // Position GPS de la prise de vue (Martin, 18/12 : le lieu est repris de la photo principale)
    try{const gp=rd(ifd0,0x8825);
     if(gp){const g=t+u32(gp+8),ref=tag=>{const x=rd(g,tag);return x?String.fromCharCode(buf.getUint8(x+8)):''};
      const dms=tag=>{const x=rd(g,tag);if(!x)return null;const o=t+u32(x+8),q=k=>{const den=u32(o+k*8+4);return den?u32(o+k*8)/den:0};return q(0)+q(1)/60+q(2)/3600};
      const la=dms(2),lo=dms(4);
      if(la!=null&&lo!=null&&(la||lo)){r.lat=ref(1)==='S'?-la:la;r.lon=ref(3)==='W'?-lo:lo}}}catch(x){}
    return r.date||r.lat!=null?r:null;
   }
   if((mk&0xFF00)!==0xFF00) break;
   o+=2+len;
  }
 }catch(e){}
 return null;
}
async function sha256(file){
 try{const h=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('');}catch(e){return ''}
}
function vignette(file){
 return new Promise(res=>{
  const url=URL.createObjectURL(file), img=new Image();
  img.onload=()=>{const k=Math.min(1,360/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);try{res(c.toDataURL('image/jpeg',0.6))}catch(e){res('')}};
  img.onerror=()=>{URL.revokeObjectURL(url);res('')};
  img.src=url;
 });
}
const ROLE_PHOTO=['Photo du cas (preuve)','Photo de l\'identifiant retrouvé'];
const rolePhoto=(d,k)=>d.depuisSignalement&&k<2?ROLE_PHOTO[k]:(d.mat==='statio'&&k===0?'Photo principale : plaque arrière (en grand dans le Word)':`Photo ${k+1}`);
const thumbOk=u=>/^data:image\/jpeg;base64,/.test(u||'');

/* ── Écrans ── */
/* Accueil (Martin, 18/12) : les boutons de paramétrage passent en haut, avant la liste ; chaque brouillon a sa croix
 * de suppression, confirmée dans la liste ; un constat en cours non enregistré est proposé à la reprise. */
const titreD=d=>(infD(d)||{titre:'Infraction à choisir'}).titre;
const enCoursAReprendre=()=>{if(!ENCOURS||!ENCOURS.d)return false;const x=drafts.find(y=>y.id===ENCOURS.d.id);return !x||JSON.stringify(x)!==JSON.stringify(ENCOURS.d)};
function confirmeHtml(t,s,oui,non,extra){return `<div class="card" style="border-color:#F5C2C2;background:var(--red-light)"><div style="font-weight:700;font-size:14px">${t}</div><div style="font-size:12.5px;color:var(--muted);margin:2px 0 10px">${s}</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn bs2" ${non}>Annuler</button><button class="btn" style="background:var(--red);color:#fff" ${oui}>Supprimer</button>${extra||''}</div></div>`}
/* Numéro attribué par l'appli (Piet, 23/12) : si le constat est supprimé « par erreur » (essai, doublon), son numéro est
 * libéré pour ne pas laisser de trou. Possible tant que le numéro n'a pas été modifié à la main et qu'aucun Word n'a été produit. */
/* Numérotation automatique (Piet, 30/12) : le numéro est donné au premier de ces gestes (Word téléchargé, photos renommées, enregistrement) s'il n'y en a pas encore. Corrigeable dans le champ ; « Erreur / test » le libère comme avant. */
function attribuerNumero(d){
 if(d.numero)return false;
 const m=d.mat;CFG.libres=CFG.libres||{};CFG.next=CFG.next||{};const lib=((CFG.libres)[m]||[]).slice().sort((a,b)=>a-b);let n;
 if(lib.length){n=lib.shift();CFG.libres[m]=lib}else{n=parseInt(CFG.next[m],10)||1;CFG.next[m]=n+1}
 d.numero=formatNumero(m,n,d.date);d.numAuto=n;d.numAutoStr=d.numero;journal('numero_attribue',d);saveCfg();
 return true;
}
const numAttribue=d=>!!(d&&d.numAuto&&d.numero&&d.numero===d.numAutoStr); // numéro donné par l'appli et non retouché à la main
const numLibre=d=>numAttribue(d)&&!d.wordProduit;
const numDejaSauve=d=>{const x=drafts.find(y=>y.id===d.id);return !!(x&&x.numAuto===d.numAuto&&x.numero===d.numero)}; // le brouillon enregistré porte déjà ce numéro
const boutonErreur=(d,att)=>numAttribue(d)?`<button class="btn" style="flex:1 1 100%;background:var(--navy);color:#fff" ${att}>${d.wordProduit?'C\'était un test : supprimer et libérer':'Erreur / test : supprimer et libérer'} le n° ${esc(d.numero)}</button>`:'';
const prochainNum=m=>(((CFG.libres||{})[m]||[])[0])||parseInt(CFG.next[m],10)||1;
function libererNumero(d){
 if(!numAttribue(d))return '';
 const m=d.mat,n=+d.numAuto;CFG.libres=CFG.libres||{};
 const l=new Set(CFG.libres[m]||[]);l.add(n);
 let nx=parseInt(CFG.next[m],10)||1;
 while(l.has(nx-1)){l.delete(nx-1);nx--} // dernier numéro attribué : le compteur recule simplement
 CFG.next[m]=nx;CFG.libres[m]=[...l].sort((a,b)=>a-b);saveCfg();
 return d.numero;
}
function redac(){
 const list=drafts.length?drafts.map(d=>{const c=completude(d);const m=MAT[d.mat]||MAT.statio;
  if(S.confirmDel===String(d.id))return confirmeHtml(`Supprimer « ${esc(titreD(d))}${d.numero?' '+esc(d.numero):''} » ?`,'Le brouillon et ses photos sont effacés de cet appareil. Cette action est définitive.'+(numAttribue(d)?(d.wordProduit?' Un Word a déjà été produit avec ce numéro : ne le libérez que si c\'était un test, sinon il risque d\'être attribué deux fois. Sinon le numéro reste utilisé (trou dans la numérotation).':' Son numéro reste utilisé (trou dans la numérotation), sauf avec « Erreur / test ».'):''),`data-delok="${esc(d.id)}"`,'data-delno="1"',boutonErreur(d,`data-delerr="${esc(d.id)}"`));
  return `<div class="drow"><label class="selb" title="Sélectionner pour le téléchargement groupé"><input type="checkbox" data-sel="${esc(d.id)}" ${selOn(d.id)?'checked':''} aria-label="Sélectionner ce constat"></label><button class="pick" data-open="${esc(d.id)}" style="border-left:5px solid ${m.ac}"><div><div class="t">${esc(titreD(d))}${d.numero?' <span class="tag t-mut">'+esc(d.numero)+'</span>':''}</div><div class="s">${esc(m.nom)} · ${esc((d.plaque&&plaqueD(d))||d.pNom||d.rue||'—')} · ${esc(fr(d.date))} · <span style="color:${c.manque===0?'var(--green)':'var(--orange)'}">${c.manque===0?'complet':c.manque+' point(s) à compléter'}</span></div></div><span class="chev">${ic('chev')}</span></button><button class="xdel" data-deldraft="${esc(d.id)}" aria-label="Supprimer ce brouillon" title="Supprimer ce brouillon">✕</button></div>`}).join('')
  :`<div class="card empty">Aucun constat en cours.<br>Commencez par « Nouveau constat ».</div>`;
 const ec=enCoursAReprendre()?ENCOURS:null;
 const bandeau=!ec?'':S.confirmDel==='encours'?confirmeHtml('Abandonner le constat en cours ?','Les saisies non enregistrées sont perdues.'+(numLibre(ec.d)&&!numDejaSauve(ec.d)?' Son numéro reste utilisé (trou dans la numérotation), sauf avec « Erreur / test ».':''),'data-delok="encours"','data-delno="1"',numDejaSauve(ec.d)?'':boutonErreur(ec.d,'data-delerr="encours"'))
  :`<div class="card" style="border:2px solid var(--gold-dark);background:var(--orange-light)"><div class="lbl" style="color:#7A4B00">Constat en cours non enregistré</div><div style="font-weight:700">${esc(titreD(ec.d))}${ec.d.numero?' <span class="tag t-mut">'+esc(ec.d.numero)+'</span>':''}</div><div style="font-size:12px;color:var(--muted)">${esc(MAT[ec.d.mat]?MAT[ec.d.mat].nom:'')} · ${esc((ec.d.plaque&&plaqueD(ec.d))||ec.d.pNom||ec.d.rue||'—')} · ${(ec.d.photos||[]).length} photo(s) · dernière saisie à ${esc(hm(ec.quand))}</div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn bs2" id="ecdel" style="flex:0 0 auto">Abandonner</button><button class="btn bg" id="ecgo">Reprendre</button></div></div>`;
 return `<div class="scr">${bandeau}
  <div class="g3">
   <button class="tile" data-go="modeles"><b>Modèles Word et signature</b><span>${MODELES.length?`${MODELES.length} modèle(s)`:'Aucun modèle'}${MA_SIG?' · signée':' · sans signature'}</span></button>
   <button class="tile" id="xlsx"><b>Export Excel</b><span>Publipostage, une feuille par matière</span></button>
   <button class="tile" id="journal"><b>Journal d'utilisation</b><span>Sans plaque ni nom</span></button>
  </div>
  <details class="card" ${!CFG.codeStatio?'open':''}><summary class="lbl" style="cursor:pointer">Mes réglages : numéros, second passage</summary>
   <div class="f" style="margin-top:8px"><label for="nomPV">Mon nom sur les PV</label><input type="text" id="nomPV" value="${esc(nomPV())}" placeholder="ex. Dupont J."></div>
   <div class="row" style="margin-top:8px"><div class="f"><label for="codeStatio">Code agent (stationnement)</label><input type="text" inputmode="numeric" id="codeStatio" value="${esc(CFG.codeStatio)}" placeholder="ex. 7"></div>
    <div class="f"><label for="initiales">Initiales (RGP / Env.)</label><input type="text" id="initiales" value="${esc(CFG.initiales||initialesDe(MOI))}" style="text-transform:uppercase"></div></div>
   <div class="lbl">Prochain numéro par matière</div>
   ${['statio','rgp','env'].filter(m=>RC.rgpEnv||m==='statio').map(m=>`<div class="f"><label for="next_${m}">${MAT[m].nom} → <span id="ex_${m}">${esc(formatNumero(m,CFG.next[m]))}</span></label><input type="text" inputmode="numeric" id="next_${m}" value="${esc(CFG.next[m])}"></div>`).join('')}
   <button class="btn bs2" id="savecfg" style="width:100%">Enregistrer</button>
   <p class="lead" style="margin-top:8px">Version de test : compteur propre à ce téléphone. Dans la version finale, il sera tenu par le serveur (pas de doublon).</p>
   <details style="margin-top:10px"><summary class="lbl" style="cursor:pointer">Infractions à second passage (rappel ${RAPPEL_MIN} min)</summary>
    <p class="lead" style="margin-top:6px">Pour ces infractions, l'appli demande l'heure du second passage et vous le rappelle ${RAPPEL_MIN} minutes après la photo principale.</p>
    ${parInf('statio').map(([k,i])=>`<label class="chk ${listeP2().includes(k)?'on':''}" style="padding:8px 10px;margin-bottom:6px"><input type="checkbox" data-p2="${k}" ${listeP2().includes(k)?'checked':''}><div><div class="t" style="font-size:13px">${esc(i.titre)}</div></div></label>`).join('')}
   </details>
   ${drafts.length?'<button class="btn bs2" id="purge" style="width:100%;margin-top:8px;color:var(--red)">Effacer tous mes brouillons de test</button>':''}
  </details>
  <h2>Mes constats (test)</h2><p class="lead">Brouillons conservés sur cet appareil uniquement, pour ce compte.</p>${barreSel()}${list}
 </div><div class="bar"><button class="btn bg" data-go="matiere">+ Nouveau constat</button></div>`}

/* ── Téléchargement groupé (Piet, 23/12) : plusieurs constats cochés → UN seul Word (un fichier par matière), une seule impression. ── */
S.sel=S.sel||[];
const selOn=id=>S.sel.includes(String(id));
const selValides=()=>drafts.filter(d=>selOn(d.id));
function barreSel(){
 if(!drafts.length)return '';
 const n=selValides().length,tout=n===drafts.length;
 return `<div class="card selbar"><label class="selall"><input type="checkbox" id="selall" ${tout?'checked':''}> <span>Tout sélectionner</span></label>
  <div class="selinfo">${n?`<b>${n}</b> constat${n>1?'s':''} sélectionné${n>1?'s':''}`:'Cochez les constats de la journée à regrouper'}</div>
  <button class="btn bg" id="dlsel" ${n?'':'disabled'} style="flex:none;min-height:42px">Télécharger la sélection (1 seul Word)</button>
  <p class="lead" style="margin:0;width:100%">Un seul fichier Word, un constat par page (photos et signature comprises) : une seule ouverture et une seule impression depuis Word. Le bouton « Word » de chaque constat reste disponible pour le télécharger seul.</p></div>`;
}
const slug=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let GROUPE_EN_COURS=false;
async function exportGroupe(){
 if(GROUPE_EN_COURS)return;
 const lot=selValides();
 if(!lot.length)return toast('Cochez d\'abord au moins un constat');
 if(!window.AppSacWord||!window.JSZip)return toast('Module Word non chargé');
 // une seule série de questions pour tout le lot
 const manques=lot.map(d=>[d,completude(d).manque]).filter(x=>x[1]>0);
 if(manques.length&&!confirm(`${manques.length} constat(s) sur ${lot.length} ont des points obligatoires manquants :\n`+manques.map(([d,n])=>`• ${d.numero||titreD(d)} : ${n} point(s)`).join('\n')+'\n\nProduire quand même le Word groupé ?'))return;
 const grp={signer:!!MA_SIG,basses:[]};
 const nonSignes=lot.filter(d=>!d.signer);
 if(!MA_SIG&&nonSignes.length&&!CFG.sigInfo){CFG.sigInfo=true;saveCfg();alert('Pour signer vos PV : enregistrez l\'image de votre signature dans « Mes modèles Word et ma signature » (écran d\'accueil). Ce Word sera produit sans signature.')}
 GROUPE_EN_COURS=true;const bouton=$('#dlsel');if(bouton)bouton.disabled=true;
 try{
  const parMat={};for(const d of lot)(parMat[d.mat||'statio']=parMat[d.mat||'statio']||[]).push(d);
  const fichiers=[],ecartes=[];let i=0;
  const jour=new Date().toLocaleDateString('sv-SE');
  for(const [mt,ds] of Object.entries(parMat)){
   const ok=[];
   for(const d of ds){i++;toast(`Préparation du Word ${i}/${lot.length}…`);
    const res=await exportWord(d,grp);
    if(!res||res.err)ecartes.push(`${d.numero||titreD(d)} : ${res&&res.err||'non produit'}`);else ok.push(res)}
   if(!ok.length)continue;
   const nom=`constats-${slug((MAT[mt]||MAT.statio).nom)}-${jour}-${ok.length}`;
   const un=ok.length===1;
   const pv=un?ok[0].r.fichier:await AppSacWord.fusionner(ok.map(x=>x.r.fichier));
   fichiers.push({blob:pv,nom:(un?ok[0].nomW:nom)+'.docx',dossier:'appsac-word'});
   const cour=ok.filter(x=>x.r.courrier).map(x=>x.r.courrier);
   if(cour.length)fichiers.push({blob:cour.length===1?cour[0]:await AppSacWord.fusionner(cour),nom:(un?ok[0].nomW:nom)+'-courriers.docx',dossier:'appsac-word'});
  }
  if(fichiers.length)await sauver(fichiers);
  const nb=lot.length-ecartes.length;
  toast(fichiers.length?`Word groupé prêt : ${nb} constat(s)`:'Aucun Word produit');
  const notes=[];
  if(ecartes.length)notes.push('Non inclus :\n'+ecartes.map(x=>'• '+x).join('\n'));
  if(grp.basses.length)notes.push('À vérifier :\n'+grp.basses.map(x=>'• '+x).join('\n'));
  if(notes.length)alert(notes.join('\n\n'));
 }catch(e){toast('Word groupé impossible : '+(e&&e.message||e))}
 finally{GROUPE_EN_COURS=false;render()}
}

const parInf=mt=>Object.entries(INF).filter(([,i])=>i.mat===mt).sort((x,y)=>x[1].titre.localeCompare(y[1].titre,'fr'));
function modeles(){
 return `<button class="back" data-go="redac">${ic('back')}Mes constats</button><div class="scr">
  <h2>Mes modèles et ma signature</h2>
  <div class="card" style="margin-bottom:12px"><div class="lbl">Ma signature</div>
   <div id="sigzone" style="font-size:12.5px">${MA_SIG?`<img src="${esc(MA_SIG)}" alt="Ma signature" style="max-height:70px;background:#fff;border:1px solid var(--border);border-radius:6px;padding:4px;display:block;margin-bottom:6px"><label class="hbtn" for="sigf" style="color:var(--blue);border-color:#C8D7EA;background:#fff;cursor:pointer">Remplacer</label> <button class="hbtn" style="color:var(--red);border-color:#F5C2C2;background:#fff" id="delsig">Retirer</button>`:`<label class="fill" for="sigf" style="display:flex;align-items:center;justify-content:center;gap:8px;border-color:var(--blue);color:var(--blue)">Ajouter l'image de ma signature (photo ou PNG)</label>`}<input type="file" id="sigf" accept="image/*" style="display:none">
    <div style="color:var(--muted);margin-top:6px">Gardée sur cet appareil uniquement. Ajoutée automatiquement à chaque Word que vous téléchargez (le second agent ne signe jamais).</div></div></div>
  <div class="lbl">Mes modèles Word</div>
  <div class="note n-info">Chargez ici vos modèles de publipostage (.docx ou .docm, avec les champs «Nom», «Plaque»…). Ils restent <b>sur cet appareil</b> : rien n'est envoyé ni publié. Le Word du constat est produit à partir du modèle, sans modifier sa mise en page. Les macros des .docm ne sont jamais exécutées.</div>
  ${RC.rgpEnv?'<div style="font-size:12px;color:var(--muted);margin:8px 0">Pour le RGP et l\'Environnement, ajoutez les modèles dans leur section plus bas (personne physique ou entreprise).</div>':''}<label class="fill" for="modf" style="display:flex;align-items:center;justify-content:center;gap:8px;border-color:var(--blue);color:var(--blue)">Ajouter des modèles</label><input type="file" id="modf" accept=".docx,.docm,.doc" multiple style="display:none">
  ${['statio','rgp','env',''].map(mt=>{const ms=MODELES.filter(m=>m.mat===mt);if(!mt&&!ms.length)return '';
   const infs=mt?parInf(mt):[];
   return `<details class="card" style="margin-bottom:10px;border-left:5px solid ${mt?MAT[mt].ac:'var(--border)'}" ${ms.length||mt==='statio'?'open':''}><summary class="lbl" style="cursor:pointer">${mt?esc(MAT[mt].nom):'À classer'} · ${ms.length} modèle(s)</summary>
    ${mt&&mt!=='statio'?`<div class="note n-info" style="margin-top:6px">L'infraction et la situation sont lues dans le nom du fichier : corrigez-les si besoin. L'article et les textes types viennent du modèle.${mt==='env'?' Modèles au format .doc : ouvrez-les dans Word et « Enregistrer sous » .docx.':''}</div>`:''}
    ${mt&&mt!=='statio'&&RC.rgpEnv?`<div class="lbl" style="margin-top:8px">Ajouter des modèles :</div><div style="display:flex;gap:6px;margin-top:4px">${['phys','ent'].map(k=>`<label class="fill" for="modf_${k}_${mt}" style="flex:1;display:flex;align-items:center;justify-content:center;border-color:var(--blue);color:var(--blue);padding:10px 6px">+ ${LIB_CIBLE[k]}</label><input type="file" id="modf_${k}_${mt}" accept=".docx,.docm,.doc" multiple style="display:none">`).join('')}</div>`:''}
    ${mt&&mt!=='statio'&&ms.length?`<div class="f" style="margin-top:8px"><label for="delfam_${mt}">Retirer toute une infraction (tous ses modèles)</label><div style="display:flex;gap:6px"><select id="delfam_${mt}" style="flex:1">${famillesDe(mt).map(([f,l])=>`<option value="${esc(f)}">${esc(f)} (${l.length})</option>`).join('')}</select><button type="button" class="hbtn" data-delfam="${mt}" style="color:var(--red);border-color:#F5C2C2;background:#fff">Retirer</button></div></div>`:''}
    ${!mt?`<div class="note n-info" style="margin-top:6px">Choisissez la matière de chaque modèle, puis son infraction.</div>`:''}
    ${ms.map(m=>`<div style="border-top:1px solid var(--border);padding-top:8px;margin-top:8px"><div style="display:flex;gap:8px;align-items:center"><div style="flex:1;font-size:13px;word-break:break-word"><b>${esc(m.nom)}</b></div><button class="hbtn" style="color:var(--red);border-color:#F5C2C2;background:#fff" data-delmod="${esc(m.cle)}" aria-label="Retirer le modèle">✕</button></div>
     <div class="row" style="margin-top:6px"><div class="f" style="flex:0 0 30%"><label for="mt_${esc(m.cle)}">Matière</label><select id="mt_${esc(m.cle)}" data-modmat="${esc(m.cle)}"><option value="">— à classer —</option>${['statio','rgp','env'].map(x=>`<option value="${x}" ${m.mat===x?'selected':''}>${({statio:'Statio',rgp:'RGP',env:'Env.'})[x]}</option>`).join('')}</select></div>
     ${mt&&mt!=='statio'?`<div class="f"><label for="fa_${esc(m.cle)}">Infraction</label><input type="text" id="fa_${esc(m.cle)}" data-famille="${esc(m.cle)}" value="${esc(m.famille)}" list="fams_${mt}" autocomplete="off"></div></div>
     <div class="f"><label for="va_${esc(m.cle)}">Situation</label><input type="text" id="va_${esc(m.cle)}" data-variante="${esc(m.cle)}" value="${esc(m.variante)}" autocomplete="off"></div>
     <div class="f"><label for="ci_${esc(m.cle)}">Pour</label><select id="ci_${esc(m.cle)}" data-modcible="${esc(m.cle)}">${['phys','ent'].map(k=>`<option value="${k}" ${cibOf(m)===k?'selected':''}>${LIB_CIBLE[k]}</option>`).join('')}</select></div>
     <div style="font-size:12px;color:var(--muted)">${m.info.article?esc(m.info.article):'<span style="color:var(--red)">Ligne d\'infraction introuvable dans ce modèle</span>'}</div></div>`
     :`<div class="f"><label for="as_${esc(m.cle)}">Infraction</label><select id="as_${esc(m.cle)}" data-assoc="${esc(m.cle)}" ${mt?'':'disabled'}><option value="">— non associé —</option>${infs.map(([k,i])=>`<option value="${k}" ${m.type===k?'selected':''}>${esc(i.titre)}</option>`).join('')}</select></div></div></div>`}`).join('')||'<div style="font-size:12.5px;color:var(--muted);margin-top:6px">Aucun modèle.</div>'}
    ${mt&&mt!=='statio'?`<datalist id="fams_${mt}">${famillesDe(mt).map(([f])=>`<option value="${esc(f)}">`).join('')}</datalist>${ms.length?`<div style="font-size:12px;color:var(--muted);margin-top:8px">${famillesDe(mt).length} infraction(s) proposée(s) à la rédaction.</div>`:''}`:''}
    ${mt==='statio'&&ms.length?(()=>{const sans=infs.filter(([k])=>!MODELES.some(m=>m.type===k));return sans.length?`<div style="font-size:12px;color:var(--muted);margin-top:8px">${sans.length} infraction(s) sans modèle : ${sans.map(([,i])=>esc(i.titre)).join(', ')}</div>`:''})():''}
   </details>`}).join('')}
 </div>`}
const cleStock=(nom,cib)=>uid+'|'+(cib==='ent'?'ent|':'')+nom;
function modeleDe(type){return MODELES.find(m=>m.type===type)||null}
function modeleDu(d){const i=infD(d)||{};return i.modele?(MODELES.find(m=>m.cle===d.modele)||null):modeleDe(d.type)}
/* Signature photographiée sur papier : fond clair rendu transparent, marges retirées (PNG). */
async function signatureNette(f){
 const im=await imgDe(f);const k=Math.min(1,1200/Math.max(im.naturalWidth,im.naturalHeight));
 const W=Math.round(im.naturalWidth*k),H=Math.round(im.naturalHeight*k);const c=document.createElement('canvas');c.width=W;c.height=H;const cx=c.getContext('2d');cx.drawImage(im,0,0,W,H);URL.revokeObjectURL(im.src);
 const d=cx.getImageData(0,0,W,H);let x0=W,y0=H,x1=-1,y1=-1;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,a=d.data[i+3],l=.299*d.data[i]+.587*d.data[i+1]+.114*d.data[i+2];
  if(a<20||l>185){d.data[i+3]=0}else{d.data[i+3]=Math.min(a,Math.round((185-l)*255/120)+60);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(x1<0)throw new Error('signature vide');
 cx.putImageData(d,0,0);const m=6;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(W-1,x1+m);y1=Math.min(H-1,y1+m);
 const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
 return await new Promise(res=>o.toBlob(b=>res({blob:b,w:o.width,h:o.height}),'image/png'));
}
async function chargerSignature(){try{const r=await AppSacWord.Stock.lire('photos',uid+'|signature');if(!r){MA_SIG='';return}let b='';const a=new Uint8Array(r.data);for(let i=0;i<a.length;i+=8192)b+=String.fromCharCode.apply(null,a.subarray(i,i+8192));MA_SIG=`data:${/png/.test(r.type)?'image/png':'image/jpeg'};base64,${btoa(b)}`}catch(e){MA_SIG=''}}
async function chargerModeles(){try{
 const l=await AppSacWord.Stock.liste('modeles',uid+'|');
 for(const [cle,v] of l){if((!v.info||v.info.v!==5)&&v.data){try{v.info=await AppSacWord.infosModele(v.data);if(!v.mat&&!INF[v.type])v.mat=v.info.mat||'';if(!v.famille)Object.assign(v,familleVariante(v.nom));await AppSacWord.Stock.poser('modeles',cle,v)}catch(e){}}}
 MODELES=l.map(([cle,v])=>{const fv=v.famille?{famille:v.famille,variante:v.variante||'Standard'}:familleVariante(v.nom);const inf=v.info||{};
  return {cle,nom:v.nom,cible:v.cible||'',type:v.type||'',mat:(INF[v.type]||{}).mat||v.mat||inf.mat||'',famille:fv.famille,variante:fv.variante,
   info:{article:inf.article||'',personne:inf.personne||'',constat:inf.constat||'',renseignements:inf.renseignements==null?null:inf.renseignements,champs:inf.champs||[]}}})
  .sort((a,b)=>a.nom.localeCompare(b.nom,'fr'));
}catch(e){MODELES=[]}}
/* RGP / Environnement (demande de Martin, 12/12) : l'infraction (« famille ») et sa variante (locataire, suspect,
 * entreprise…) sont lues dans le nom du fichier du modèle, corrigeables dans « Mes modèles ». L'article, la qualité
 * de la personne et les textes types viennent du modèle lui-même : aucun texte juridique n'est écrit dans le code. */
const cap=t=>t?t.charAt(0).toUpperCase()+t.slice(1):t;
const VAR_RE=/\s+(?:-\s+)?(?=(?:suspect|personnes?|locataire|propri[ée]taire|pas de ci|cam[ée]ra|entreprise|soci[ée]t[ée]|mineur|homme|femme|fran[cç]ais|voiture|absence|pris sur le fait)\b)/i;
function familleVariante(nom){
 const n=String(nom||'').replace(/\.(docx|docm|doc)$/i,'').replace(/\(\s*r[ée]cup[ée]r[ée]\s*\)/ig,'').replace(/^\s*\d+\s*\)?\s+/,'').replace(/\s+/g,' ').trim();
 let fam=n;const vars=[];const i=n.search(/\s*\(|\s*---/);if(i>0){fam=n.slice(0,i);vars.push(n.slice(i))}
 const m=fam.split(VAR_RE);if(m.length>1){fam=m[0];vars.unshift(m.slice(1).join(' '))}
 fam=fam.replace(/\s+\d+$/,'').replace(/\s*-\s*$/,'').trim();
 const variante=vars.join(' ').replace(/---/g,',').replace(/[()]/g,' ').replace(/\s*,\s*/g,', ').replace(/\s+/g,' ').replace(/^[\s,-]+|[\s,-]+$/g,'').trim();
 return {famille:cap(fam),variante:cap(variante)||'Standard'};
}
const cibOf=m=>m.cible==='ent'?'ent':'phys';
const cleType=m=>'m|'+m.mat+'|'+m.famille+(cibOf(m)==='ent'?'|ent':'');
/* Fiche d'infraction : registre (stationnement) ou modèle de l'agent (RGP / Environnement). */
function infDe(type,cleModele){
 if(INF[type])return INF[type];
 if(!/^m\|/.test(type||''))return null;
 const [,mat,fam,cb]=type.split('|');const cible=cb==='ent'?'ent':'phys';
 const ms=MODELES.filter(m=>m.mat===mat&&m.famille===fam&&cibOf(m)===cible);const m=ms.find(x=>x.cle===cleModele)||ms[0];
 if(!m)return {mat,titre:fam,sous:'Modèle absent de cet appareil',art:'',personne:'PERSONNE',statut:'modele',conf:[],modele:true,absent:true,cible};
 return {mat,titre:fam,sous:m.variante,art:m.info.article,personne:m.info.personne||'PERSONNE',statut:'modele',conf:[],modele:true,cle:m.cle,champs:m.info.champs,cible:m.cible};
}
const infD=d=>infDe(d.type,d.modele);
const famillesDe=(mat,cible)=>{const g={};MODELES.filter(m=>m.mat===mat&&(!cible||cibOf(m)===cible)).forEach(m=>{(g[m.famille]=g[m.famille]||[]).push(m)});return Object.entries(g).sort((a,b)=>a[0].localeCompare(b[0],'fr'))};
function choisirModele(m){
 const d=S.d;S.cherche='';d.type=cleType(m);d.cible=cibOf(m);d.modele=m.cle;d.conf={};
 d.constatModele=m.info.constat||'';d.constatBase=d.constatModele;d.constatAuto='';{const kd=kindDeTexte(d.constatBase);d.nbCarton=(kd==='bav'||kd==='cim'||kd==='pub'||kd==='snc'||kd==='env'||kd==='pmc')?'0':'1';d.nbSacC=(kd==='carton'||kd==='bav'||kd==='cim'||kd==='pub'||kd==='snc'||kd==='env'||kd==='pmc')?'0':'1';d.nbSacNC=(kd==='snc'||kd==='env')?'1':'0';d.nbPMC=kd==='pmc'?'1':'0'}d.rensModele=m.info.renseignements||'';d.rensBase=d.rensModele;d.rensAuto='';d.rensAdapte=false;d.rensMain=false;d.texteRelu=false;d.extra=d.extra||{};
 go('wizard',{step:1});
}
function variante(){
 const ms=MODELES.filter(m=>m.mat===S.d.mat&&m.famille===S.fam&&cibOf(m)===(S.d.cible||'phys'));
 return `<button class="back" data-go="infraction">${ic('back')}Infractions</button><div class="scr">
  <h2>${esc(S.fam)}</h2><p class="lead">Quelle situation ? (un modèle par situation)</p>
  ${ms.map(m=>`<button class="pick" data-modele="${esc(m.cle)}"><div><div class="t">${esc(m.variante)}</div><div class="s">${esc(m.nom)}${m.info.personne?' · '+esc(m.info.personne):''}</div></div><span class="chev">${ic('chev')}</span></button>`).join('')}
 </div>`}
function devinerType(nom){const n=AppSacWord.nomNormalise(nom);for(const [k,l] of Object.entries(MODELE_NOMS))if(l.some(x=>AppSacWord.nomNormalise(x)===n))return k;return ''}

/* Personne physique / entreprise (Martin, 28/12) : RGP et Environnement ont ~100 modèles « personne physique » et ~50 « entreprise »,
 * aux noms identiques. Le choix est fait au début du constat ; il filtre les modèles. */
const LIB_CIBLE={phys:'Personne physique',ent:'Entreprise'};
const boutonsCible=(attr,cur)=>`<div style="display:flex;gap:6px;margin:6px 0 10px">${['phys','ent'].map(k=>`<button type="button" class="hbtn" ${attr}="${k}" aria-pressed="${cur===k}" style="flex:1;padding:10px 6px;${cur===k?'background:var(--blue);color:#fff;border-color:var(--blue)':'color:var(--blue);border-color:#C8D7EA;background:#fff'}">${LIB_CIBLE[k]}</button>`).join('')}</div>`;
const selCible=d=>boutonsCible('data-cible2',d.cible||'phys');
function cible(){
 const d=S.d;const m=MAT[d.mat];
 return `<button class="back" data-go="matiere">${ic('back')}Matière</button><div class="scr">
  <h2>Qui est visé ?</h2><p class="lead">${esc(m.nom)} : les modèles ne sont pas les mêmes pour une personne physique et pour une entreprise.</p>
  <button class="pick" data-cible="phys" style="border-left:5px solid ${m.ac}"><div><div class="t">Personne physique</div><div class="s">Particulier, suspect, propriétaire, locataire…</div></div><span class="chev">${ic('chev')}</span></button>
  <button class="pick" data-cible="ent" style="border-left:5px solid ${m.ac}"><div><div class="t">Entreprise</div><div class="s">Société, commerce, association…</div></div><span class="chev">${ic('chev')}</span></button>
 </div>`}
function matiere(){
 const opts=(DEPUIS_SIG?['rgp','env']:['statio','rgp','env']).filter(m=>RC.rgpEnv||m==='statio');
 return `<button class="back" data-go="redac">${ic('back')}Mes constats</button><div class="scr">
  <h2>Quelle matière ?</h2><p class="lead">${DEPUIS_SIG?'Depuis un signalement : photo du cas et photo de l\'identifiant retrouvé.':'Un constat appartient à une seule matière.'}</p>
  ${opts.map(m=>`<button class="pick" data-mat="${m}" style="border-left:5px solid ${MAT[m].ac}"><span style="color:${MAT[m].ac}">${ic(MAT[m].ic)}</span><div><div class="t">${MAT[m].nom}</div><div class="s">${MAT[m].sous}</div></div><span class="chev">${ic('chev')}</span></button>`).join('')}
 </div>`}

const normCherche=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9.]+/g,' ');
// Synonymes usuels ajoutés au texte cherché (n'apparaissent nulle part à l'écran).
const SYN_CHERCHE=[[/\bpmr\b/,'handicape handicap invalide mobilite reduite'],[/passage pieton/,'zebra clous'],[/trottoir/,'accotement']];
const texteCherche=t=>{let n=normCherche(t);for(const [re,plus] of SYN_CHERCHE)if(re.test(n))n+=' '+plus;return n};
/* Filtre sur place (sans redessiner l'écran, pour garder le clavier ouvert). Tous les mots tapés doivent être présents. */
function filtrerInfractions(){
 const el=$('#cherche');if(!el)return;S.cherche=el.value;const mots=normCherche(el.value).split(' ').filter(Boolean);let n=0;
 document.querySelectorAll('.pick[data-cherche]').forEach(b=>{const ok=mots.every(m=>b.dataset.cherche.includes(m));b.style.display=ok?'':'none';if(ok)n++});
 const r=$('#rien');if(r)r.style.display=n?'none':'';
}
function infraction(){
 const d=S.d;
 const list=Object.entries(INF).filter(([,i])=>i.mat===d.mat).sort((x,y)=>x[1].titre.localeCompare(y[1].titre,'fr'));
 const fams=d.mat==='statio'?[]:famillesDe(d.mat,d.cible||'phys');
 if(fams.length) return `<button class="back" data-step="0">${ic('back')}Photos</button><div class="scr">
  <h2>Quelle infraction ?</h2><p class="lead">${esc(MAT[d.mat].nom)} · ${d.cible==='ent'?'entreprises':'personnes physiques'} · d'après vos modèles</p>${d.mat!=='statio'?selCible(d):''}
  <label class="hbtn" for="modf2" style="float:right;margin:-4px 0 4px;color:var(--blue);border-color:#C8D7EA;background:#fff;cursor:pointer">+ Ajouter un modèle${d.mat!=='statio'?' '+(d.cible==='ent'?'« entreprise »':'« personne physique »'):''}</label><input type="file" id="modf2" accept=".docx,.docm,.doc" multiple style="display:none">
  <div class="f" style="clear:both"><label for="cherche">Rechercher</label><input type="search" id="cherche" placeholder="ex. sac, PMC, chien, 176…" autocomplete="off" value="${esc(S.cherche||'')}"></div>
  <div id="rien" class="card empty" style="display:none">Aucune infraction ne correspond. Essayez un autre mot, ou ajoutez son modèle avec le bouton ci-dessus.</div>
  ${fams.map(([f,ms])=>{const arts=[...new Set(ms.map(m=>m.info.article).filter(Boolean))];return `<button class="pick" data-fam="${esc(f)}" data-cherche="${esc(texteCherche([f,ms.map(m=>m.variante+' '+m.nom).join(' '),arts.join(' ')].join(' ')))}"><div><div class="t">${esc(f)}${arts.length>1?'<span class="tag t-warn">Articles différents selon le modèle</span>':''}</div><div class="s">${ms.length>1?ms.length+' situations · ':esc(ms[0].variante)+' · '}${esc(arts[0]||'article non lu')}</div></div><span class="chev">${ic('chev')}</span></button>`}).join('')}
  <div class="note n-info" style="margin-top:8px">Liste tirée de vos modèles (Mes modèles Word). Une infraction manque ? Ajoutez son modèle.</div>
 </div>`;
 return `<button class="back" data-step="0">${ic('back')}Photos</button><div class="scr">${d.mat!=='statio'?'<div class="note n-warn">'+(d.cible==="ent"?'Aucun modèle « Entreprise » '+esc(MAT[d.mat].nom)+' sur cet appareil. Ajoutez-les avec le bouton ci-dessous, en choisissant « Entreprise ».':'Aucun modèle '+esc(MAT[d.mat].nom)+' sur cet appareil : liste provisoire. Chargez vos modèles dans « Mes modèles Word ».')+'</div>':''}
  <h2>Quelle infraction ?</h2><p class="lead">${esc(MAT[d.mat].nom)}</p>${d.mat!=='statio'?selCible(d):''}
  <label class="hbtn" for="modf2" style="float:right;margin:-4px 0 4px;color:var(--blue);border-color:#C8D7EA;background:#fff;cursor:pointer">+ Ajouter un modèle${d.mat!=='statio'?' '+(d.cible==='ent'?'« entreprise »':'« personne physique »'):''}</label><input type="file" id="modf2" accept=".docx,.docm,.doc" multiple style="display:none">
  <div class="f" style="clear:both"><label for="cherche">Rechercher</label><input type="search" id="cherche" placeholder="ex. trottoir, PMR, E9, 24.1…" autocomplete="off" value="${esc(S.cherche||'')}"></div>
  <div id="rien" class="card empty" style="display:none">Aucune infraction ne correspond. Essayez un autre mot, ou ajoutez son modèle avec le bouton ci-dessus.</div>
  ${d.mat!=='statio'&&d.cible==='ent'?'':list.map(([k,i])=>`<button class="pick" data-type="${k}" data-cherche="${esc(texteCherche([i.titre,i.sous,i.art,(MODELE_NOMS[k]||[]).join(' '),i.constat||'',(i.conf||[]).map(c=>c.label).join(' ')].join(' ')))}"><div><div class="t">${esc(i.titre)}${i.statut==='a_fournir'?'<span class="tag t-red">Modèle à fournir</span>':i.statut==='a_integrer'?'<span class="tag t-warn">Texte à intégrer</span>':''}</div><div class="s">${esc(i.sous)}${i.art?' · '+esc(i.art):''}</div></div><span class="chev">${ic('chev')}</span></button>`).join('')}
 </div>`}

// Consultation DIV (demande de Martin, 12/12) : simple lien, ouvert dans un nouvel onglet ; aucune connexion ni lecture automatique.
const URL_DIV='https://div-rest.tournai.be/Login/Index?ReturnUrl=%2FHome';
const CHAMPS_CONNUS=new Set(['Initial','Numéro','Année','Jour_texte_','Jour','Mois','Année1','Heures','Minutes','Ville_Village','Rue_','Numéro_de_maison_','Nom','Nom_2e_constatateur','Pluriel_phrase_1','Abs','Civilité_','Nom_Contrevenant_','Prénom_Contrevenant_','Jour__Date_de_naissance_Contrevenant_','Mois__Date_de_naissance_Contrevenant_','Année__Date_de_naissance_Contrevenant','Adresse_Contrevenant_et_du_TIT_De_lAu','Ville_Village_Contrevenant_et_du_TIT_','Registre_National_Contrevenant_','Plaque','Plaque_DIV','Voiture__Marque','à_prox__opposé_au_','N_Maison_','Paragraphe_1_','Cloture_PV']);
const libChamp=c=>{let l=c.replace(/TIT_?De_?lAut_?(?:Par_?_?)?\d*/gi,'autorité parentale ').replace(/_+/g,' ').replace(/\s+/g,' ').trim();
 l=l.replace(/(autorité parentale)\s*\d+/i,'$1');
 if(/autorité parentale/i.test(l)&&!/papa|maman/i.test(l)){const g=typeof parDe==='function'?parDe(c):'';if(g)l+=' '+(g==='papa'?'Papa':'Maman')}
 return l};
function champPlaque(d){return `<div class="f"><label for="plaque">Immatriculation</label><div style="display:flex;gap:6px"><input type="text" id="plaque" data-k="plaque" value="${esc(plaqueD(d))}" placeholder="${d.plaqueBrut?'texte libre':'ex. 1-ABC-123'}" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase;flex:1;min-width:0">
   <button type="button" class="btn bs2" id="plaqmode" title="Basculer entre plaque mise en forme et texte brut" aria-pressed="${d.plaqueBrut?'true':'false'}" style="flex:0 0 auto;padding:0 12px">${d.plaqueBrut?'Brut':'Formaté'}</button></div>
   <span id="plaqwarn" style="font-size:12px;color:var(--orange)">${!d.plaque||plaqueOk(d.plaque,d.plaqueBrut)?'':PLAQ_WARN}</span></div>`}
/* Nombres : menu déroulant partout (Piet, 28/12), plus de flèches − / +. */
const stepNb=(k,v,min)=>{const mx=k==='nbDoc'?20:30,cur=Math.max(min,parseInt(v,10)||min),top=Math.max(mx,cur);let o='';for(let n=min;n<=top;n++)o+=`<option value="${n}" ${n===cur?'selected':''}>${n}</option>`;return `<select id="nb_${k}" data-nbin="${k}" style="width:110px">${o}</select>`};
/* Modèles « sac C » (personne physique et entreprise, même écran) : sacs conformes / non conformes, encombrants, documents. */
/* Date des faits modifiée : si le binôme n'a pas été choisi à la main, on reprend celui du planning de cette date. */
function majBinomeDate(d){
 if(!(d.agent2Auto||!d.agent2))return;
 const b=binomePlanning(d.date);if(!b||b===d.agent2)return;
 d.agent2=b;d.agent2Auto=true;const sel=$('#agent2');if(sel)sel.value=b;
 toast(`Second agent repris du planning du ${fr(d.date)} : ${b}`);
}
/* « Renseignements » (ramassage des sacs) : à Tournai les déchets ménagers sont ramassés le VENDREDI (Piet, 28/12/2026). Les deux dates du
 * modèle sont calculées d'après la date des faits : vendredi précédent et vendredi suivant, année écrite en clair. L'agent peut tout modifier. */
const RE_RAMASS=/(a\s+eu\s+lieu\s+le\s+)([A-Za-zéèêûôç]+)\s+(\d{1,2}(?:er)?)\s+([A-Za-zéèêûôç]+)\s+20«Année\d*»(\s+et\s+aura\s+lieu\s+le\s+)([A-Za-zéèêûôç]+)\s+(\d{1,2}(?:er)?)\s+([A-Za-zéèêûôç]+)\s+20«Année\d*»/i;
const MOIS_FR=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function vendrediAutour(iso){
 const [y,m,j]=iso.split('-').map(Number),w=new Date(y,m-1,j).getDay();
 let ar=(w-5+7)%7;if(ar===0)ar=7;let av=(5-w+7)%7;if(av===0)av=7;
 return {avant:new Date(y,m-1,j-ar),apres:new Date(y,m-1,j+av)};
}
const dateLongue=t=>`${t.getDate()===1?'1er':t.getDate()} ${MOIS_FR[t.getMonth()]} ${t.getFullYear()}`;
/* Paragraphe Ipalle (PMC / cartons) : rue, zone, mois et dates des collectes avant / après les faits repris automatiquement du calendrier Ipalle
 * (Piet, 28/12). Rien n'est changé si la rue est introuvable, partagée entre zones sans choix, ou la date absente : le bloc « Calendrier Ipalle » reste disponible. */
/* Année écrite en clair dans les dates (« 03/12/25 »), jamais le jeton «Année» (Piet, 28/12) ; 2 chiffres comme dans les modèles, 4 si le jeton en a 4. */
function optsIpalle(d,r){const an=String(valModele(d).Année||'');return {rue:d.rue,zone:r.z.zone,avant:r.c.avant,apres:r.c.apres,anneeConstat:0,chiffres:an.length===4?4:2}}
function adapterIpalle(base,d){
 const A=IP(),r=d.date&&d.rue?ipCalcul(d):null;if(!A||!r||!r.z||!r.c||!(r.c.avant||r.c.apres))return null;
 return A.ajusterTexte(base,optsIpalle(d,r)).texte;
}
/* BAV caméra : la plaque écrite dans « La plaque du véhicule en question est la suivante : … » est celle saisie par l'agent (jamais celle d'un ancien dossier). */
/* BAV simple : la phrase « Les documents ont été retrouvés dans trois sacs différents (sur la droite de la photo). » vient d'un ancien dossier : retirée, il ne reste que « les dépôts sont récurrents à cet endroit » (Piet, 28/12). */
const RE_RENS_DOCS=/\s*Les\s+documents?\s+ont\s+été\s+retrouvés\s+dans[^.]*\./i;
const RE_PLAQUE_RENS=/(plaque\s+du\s+v[ée]hicule[^:.]*:\s*)([^\s.][^.]*?)(\.)/i;
function adapterRens(base,d){
 const A=IP();let t=base||'',fait=false;
 if(A&&A.concerneIpalle(base)){const x=adapterIpalle(base,d);if(x!=null){t=x;fait=true}}
 else if(d.date&&RE_RAMASS.test(base||'')){const {avant,apres}=vendrediAutour(d.date);t=base.replace(RE_RAMASS,(x,a,j1,n1,m1,b)=>`${a}vendredi ${dateLongue(avant)}${b}vendredi ${dateLongue(apres)}`);fait=true}
 if(estCam(d)&&RE_PLAQUE_RENS.test(t)){const pl=plaqueD(d);t=t.replace(RE_PLAQUE_RENS,(x,a,b,c)=>a+(pl||'…')+c);fait=true}
 if(/\b(?:monsieur|madame)\s+X\b/i.test(t)){t=adapterOccupe(t,d);fait=true}
 if(kindDepot(d)==='bav'&&RE_RENS_DOCS.test(t)){t=t.replace(RE_RENS_DOCS,'').trim();fait=true}
 return fait?t:null;
}
function majRens(d){
 if(d.rensBase==null)d.rensBase=d.rensModele||'';
 const nv=adapterRens(d.rensBase,d);if(nv==null){d.rensAdapte=false;return}
 const cur=d.rensModele||'';d.rensAdapte=true;d.rensIpalle=!!(IP()&&IP().concerneIpalle(d.rensBase));
 if(!cur.trim()||cur===d.rensBase||cur===d.rensAuto){if(cur!==nv){d.rensModele=nv;d.texteRelu=false}d.rensAuto=nv;d.rensMain=false}
 else d.rensMain=true;
}
function changeNbDoc(n){
 const d=S.d;n=Math.max(1,Math.min(20,n));const docs=docsDe(d).map(x=>Object.assign({},x));
 if(n<docs.length){const perdus=docs.slice(n).filter(x=>x.type||x.pos||x.endroit||x.sac);if(perdus.length&&!confirm('Retirer le(s) dernier(s) document(s) déjà renseigné(s) ?'))return render();docs.length=n}
 while(docs.length<n)docs.push({type:'',sac:'',pos:'',endroit:'',cont:''});
 d.docs=docs;d.texteRelu=false;render();
}
function formSacC(d){
 const docs=docsDe(d),car=estCarton(d)||estBav(d)||estPmc(d),bav=estBav(d),pmc=estPmc(d);
 return `${pmc?`<div class="f"><label>Sacs poubelles à destination de PMC (non règlementaires) dans le dépôt</label>${stepNb('nbPMC',nbPos(d.nbPMC)||1,1)}<div style="font-size:12px;color:var(--muted);margin-top:3px">Au moins 1.</div></div>
  <div class="f"><label>Sacs conformes « Ville de Tournai » présents aussi dans le dépôt</label>${stepNb('nbSacC',nbPos(d.nbSacC),0)}<div style="font-size:12px;color:var(--muted);margin-top:3px">Facultatif : 0 s'il n'y en a pas.</div></div>
  <div class="f"><label>Cartons dans le dépôt</label>${stepNb('nbCarton',nbPos(d.nbCarton),0)}<div style="font-size:12px;color:var(--muted);margin-top:3px">Facultatif : 0 s'il n'y en a pas.</div></div>`:bav?`<div class="f"><label>Sacs conformes « Ville de Tournai » dans le dépôt</label>${stepNb('nbSacC',nbPos(d.nbSacC),0)}</div>
  <div class="f"><label>Cartons dans le dépôt</label>${stepNb('nbCarton',nbPos(d.nbCarton),0)}<div style="font-size:12px;color:var(--muted);margin-top:3px">0 s'il n'y en a pas. Il faut au moins un sac ou un carton.</div></div>`:car?`<div class="f"><label>Cartons non règlementaires dans le dépôt</label>${stepNb('nbCarton',nbPos(d.nbCarton)||1,1)}<div style="font-size:12px;color:var(--muted);margin-top:3px">Au moins 1.</div></div>
  <div class="f"><label>Sacs conformes « Ville de Tournai » présents aussi dans le dépôt</label>${stepNb('nbSacC',nbPos(d.nbSacC),0)}<div style="font-size:12px;color:var(--muted);margin-top:3px">Facultatif : 0 s'il n'y en a pas.</div></div>`
  :`<div class="f"><label>Sacs conformes « Ville de Tournai » dans le dépôt</label>${stepNb('nbSacC',nbPos(d.nbSacC)||1,1)}<div style="font-size:12px;color:var(--muted);margin-top:3px">Au moins 1 : c'est ce qui permet de rédiger en « sac C » plutôt qu'en dépôt sauvage.</div></div>`}
  <div class="f"><label>Sacs non conformes dans le dépôt</label>${stepNb('nbSacNC',nbPos(d.nbSacNC),0)}</div>
  ${pmc?'':`<div class="f"><label>Sacs PMC dans le dépôt</label>${stepNb('nbPMC',nbPos(d.nbPMC),0)}<div style="font-size:12px;color:var(--muted);margin-top:3px">Sacs destinés aux PMC, souvent présents dans les dépôts. 0 s'il n'y en a pas.</div></div>`}
  ${chkHtml('encombrants',!!d.encombrants,'Encombrants à côté du dépôt','Ajoute une phrase dans les constatations')}
  ${d.encombrants?`<div class="f"><label for="encType">Type d'encombrants (facultatif)</label><input type="text" id="encType" data-k="encType" value="${esc(d.encType)}" placeholder="ex. un matelas, deux chaises"></div>`:''}
  <div class="f"><label>Documents personnels trouvés</label>${stepNb('nbDoc',docs.length,1)}<div style="font-size:12px;color:var(--muted);margin-top:3px">Au moins 1 : sans document, pas de constat.</div></div>
  ${docs.map((x,k)=>`<div class="card" style="margin-bottom:10px"><div class="lbl">${docs.length>1?'Document n° '+(k+1):'Le document'}</div>
   <div class="f"><label for="dt_${k}">Type de document (facultatif)</label><input type="text" id="dt_${k}" data-doc="${k}|type" list="doctypes" value="${esc(x.type)}" placeholder="ex. courrier, facture, étiquette de colis…"></div>
   ${car?`<div class="f"><label for="dc_${k}">Trouvé dans</label><select id="dc_${k}" data-doc="${k}|cont"><option value="carton" ${contDoc(x,d)==='carton'?'selected':''}>un carton</option><option value="sac" ${contDoc(x,d)==='sac'?'selected':''}>un sac</option></select></div>`:''}
   <div class="f"><label for="dp_${k}">Dans le ${esc(contDoc(x,d))}… (position)</label><input type="text" id="dp_${k}" data-doc="${k}|pos" value="${esc(x.pos)}" placeholder="ex. de droite, au pied du tas, côté rue"></div>
   <div class="f"><label for="de_${k}">Et ce… (endroit exact)</label><input type="text" id="de_${k}" data-doc="${k}|endroit" value="${esc(x.endroit)}" placeholder="ex. au milieu du ${esc(contDoc(x,d))}, au fond du ${esc(contDoc(x,d))}"></div>
   <div class="f"><label for="ds_${k}">Repère (pour vous, non écrit dans le texte)</label><input type="text" id="ds_${k}" data-doc="${k}|sac" value="${esc(x.sac)}" placeholder="ex. sac blanc à liens rouges"></div></div>`).join('')}
  <datalist id="doctypes">${['courrier','facture','étiquette de colis','ticket de caisse','extrait de compte','enveloppe','emballage avec étiquette d\'adresse','document administratif'].map(o=>`<option value="${esc(o)}">`).join('')}</datalist>
  <div class="note n-info">Le début des constatations est adapté à ces relevés à l'étape suivante : vous le relisez avant de produire le Word.</div>`;
}
function wizard(){
 const d=S.d,i=infD(d)||{titre:'Infraction à choisir',conf:[]},ST=steps(d),st=S.step,nom=ST[st];
 const bars=ST.map((n,k)=>`<i class="${k<st?'done':k===st?'on':''}"></i>`).join('');
 let body='';
 if(nom==='Photos'){
  body=`<div class="note n-info">${d.mat==='statio'?'Au moins <b>1 photo</b> de la preuve est obligatoire':'Photos de la preuve'}, jusqu'à ${MAX_PHOTOS} (dans le Word : <b>2 photos par page</b>, chacune ajustée pour remplir la page). La <b>photo principale</b> (la première) donne la date, l'heure et le lieu des faits. ${d.depuisSignalement?'Ajoutez d\'abord la photo du cas, puis la photo de l\'identifiant retrouvé dans le même sac.':''} Les photos restent sur cet appareil.</div>
  ${d.photos.map((p,k)=>`<div class="card" style="display:flex;gap:10px;align-items:center;margin-bottom:8px">${thumbOk(p.thumb)?`<img src="${esc(p.thumb)}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:8px">`:''}<div style="flex:1;font-size:12.5px"><b>${esc(rolePhoto(d,k))}</b><br>${p.date?`prise le ${esc(fr(p.date))} à ${esc(p.heure)} <button class="hbtn" style="color:var(--navy);border-color:var(--border);background:var(--cream2)" data-usephoto="${k}">Utiliser comme date des faits</button>`:'<span style="color:var(--muted)">date de prise de vue absente</span>'}<br><span style="color:var(--muted);font-size:11px">Empreinte : ${esc((p.hash||'').slice(0,12))}…${p.px?` · ${esc(p.px)} (qualité d'origine)`:' · <b style="color:var(--orange)">qualité réduite : retirez et ajoutez à nouveau cette photo</b>'}</span>${d.mat==='statio'&&k>0?` <button class="hbtn" style="color:var(--navy);border-color:var(--border);background:var(--cream2)" data-mainphoto="${k}">Plaque arrière : mettre en grand</button>`:''} ${d.mat!=='statio'?` <select data-role="${k}" aria-label="Rôle de la photo ${k+1}" style="font-size:12px;padding:3px 4px;margin-top:4px">${ROLES_PH.map(([v,l])=>`<option value="${v}" ${rolePh(d,p,k)===v?'selected':''}>${v?l:'Rôle de la photo…'}</option>`).join('')}</select>`:''}<button class="hbtn" style="color:var(--navy);border-color:var(--border);background:var(--cream2)" data-zoomph="${k}">${zoomOk(d)&&d.zoomPlaque.hash===p.hash?'Refaire le zoom de plaque':'Zoom de la plaque'}</button></div><button class="hbtn" style="color:var(--red);border-color:#F5C2C2;background:#fff" data-delphoto="${k}" aria-label="Retirer la photo">✕</button></div>`).join('')}
  ${zoomOk(d)?`<div class="card" style="display:flex;gap:10px;align-items:center;margin-bottom:8px">${thumbOk(d.zoomPlaque.thumb)?`<img src="${esc(d.zoomPlaque.thumb)}" alt="Zoom de la plaque" style="width:120px;max-height:72px;object-fit:contain;border-radius:6px;background:#eee">`:''}<div style="flex:1;font-size:12.5px"><b>Zoom de la plaque</b><br><span style="color:var(--muted);font-size:11.5px">Agrandi à côté de la photo principale dans le Word, recadré dans la photo d'origine (pas une nouvelle photo).</span></div><button class="hbtn" style="color:var(--red);border-color:#F5C2C2;background:#fff" id="delzoom" aria-label="Retirer le zoom">✕</button></div>`:''}
  ${d.photos.length<MAX_PHOTOS?`<label class="fill" for="ph" style="display:flex;align-items:center;justify-content:center;gap:8px;border-color:var(--blue);color:var(--blue)">${ic('cam')} Ajouter ${d.photos.length?(d.depuisSignalement&&d.photos.length===1?'la photo de l\'identifiant':'une photo'):d.depuisSignalement?'la photo du cas':'une photo de la preuve'} (${d.photos.length}/${MAX_PHOTOS})</label><input type="file" id="ph" accept="image/*" multiple style="display:none">`:''}
  ${d.mat!=='statio'&&!d.photos.length?chkHtml('sansPhoto',!!d.sansPhoto,'Constat sans photo','Rare : en tant qu\'agent assermenté, votre constat fait foi (force probante). À cocher seulement si aucune photo n\'a pu être prise.'):''}`;
 }else if(nom==='Agents'){
  const opts=AGENTS.filter(a=>a!==MOI);
  if(d.agent2&&!opts.includes(d.agent2)) opts.unshift(d.agent2);
  body=`<div class="f"><label>Agent constatateur</label><input type="text" value="${esc(MOI)}" disabled></div>
  <div class="f"><label for="agent2">Second agent présent lors des faits</label><select id="agent2" data-k="agent2"><option value="">Aucun (constat en solo)</option>${opts.map(a=>`<option ${d.agent2===a?'selected':''}>${esc(a)}</option>`).join('')}</select></div>
  ${!AGENTS.length?'<div class="note n-warn">Liste des collègues indisponible (hors connexion ?).</div>':''}
  ${d.agent2?`<div class="note n-info">Sur le PV : <b>${esc(agent2PV(d))}</b>, mentionné « absent à la clôture ». Règle du service : seul l'agent rédacteur signe ; le second agent est cité pour le lien avec ses déclarations en audition.</div><div class="f"><label for="nom2PV">Nom de ce collègue sur les PV (mémorisé sur cet appareil)</label><input type="text" id="nom2PV" value="${esc(agent2PV(d))}" placeholder="ex. Dupont J."></div>`:'<div class="note n-info">Constat en solo : le PV est rédigé au singulier (« agent constatateur communal légalement désigné »).</div>'}
  <div class="note n-info">Proposé d'office : votre binôme du jour, sinon le dernier collègue choisi.</div>`;
 }else if(nom==='Faits'){
  body=`<div class="lbl">Moment des faits</div><div class="row"><div class="f"><label for="date">Date</label><input type="date" id="date" data-k="date" value="${esc(d.date)}"></div><div class="f"><label for="heure">Heure</label><input type="time" id="heure" data-k="heure" value="${esc(d.heure)}"></div></div>
  ${d.photos.some(p=>p.date)?'<p class="lead">À l\'étape Photos, « Utiliser comme date des faits » reprend la date d\'une photo.</p>':''}`;
  if(d.mat==='statio') body+=`<div class="lbl">Véhicule</div>${champPlaque(d)}
  <div class="f"><label for="marque">Marque</label><input type="text" id="marque" data-k="marque" value="${esc(d.marque)}" list="marques" autocomplete="off"><datalist id="marques">${MARQUES.map(m=>`<option value="${esc(m)}">`).join('')}</datalist></div>
  ${LECTURE_PLAQUE&&d.photos.length?`<button class="fill" id="ocr" style="display:flex;align-items:center;justify-content:center;gap:8px;border-color:var(--blue);color:var(--blue)">${ic('cam')} Lire la plaque sur la photo principale (essai)</button>`:''}
  ${LECTURE_PLAQUE?'<p class="lead" style="margin-top:6px">Lecture sur l\'appareil, sans envoi de la photo. Le résultat est à vérifier avant de l\'utiliser.</p>':''}
  ${estP2(d)||d.heure2||d.p2Ouvert?blocP2(d):'<button class="fill" id="p2ouvre" style="margin-top:6px">+ Ajouter un second passage</button>'}`;
 }else if(nom==='Lieu'){
  const g=S.geo;
  body=`<button class="fill" id="geo" style="border-color:var(--blue);color:var(--blue)">📍 Proposer l'adresse d'après ma position</button>
  ${g?`<div class="note ${g.err?'n-warn':'n-info'}">${g.err?esc(g.err):`Proposition : <b>${esc(g.rue)} ${esc(g.num)}</b>, ${esc(g.ville)}<br><button class="btn bp" id="geook" style="margin-top:8px;width:100%">Utiliser cette adresse</button>`}</div>`:''}
  <div class="f"><label for="ville">Ville / village</label><select id="ville" data-k="ville">${(VILLES.includes(d.ville)?VILLES:[d.ville,...VILLES]).map(v=>`<option ${d.ville===v?'selected':''}>${esc(v)}</option>`).join('')}</select></div>
  <div class="f"><label for="rue">Rue</label><input type="text" id="rue" data-k="rue" value="${esc(d.rue)}"></div>
  <div class="row3"><div class="f"><label for="qual">Position</label><select id="qual" data-k="qual">${QUALS.map(v=>`<option value="${esc(v)}" ${d.qual===v?'selected':''}>${v||'(aucune)'}</option>`).join('')}</select></div><div class="f"><label for="num">N°</label><input type="text" id="num" data-k="num" value="${esc(d.num)}" inputmode="numeric"></div></div>
  ${d.lieuSource?`<div class="note n-warn">Adresse reprise ${d.lieuSource==='photo'?'de la position GPS de la photo principale':'de la position de l\'appareil au moment de la photo principale'} : vérifiez la rue et le numéro.</div>`:d.photos.length?'<div class="note n-info">La photo principale ne contient pas de position : saisissez le lieu, ou utilisez le bouton ci-dessus.</div>':''}`;
 }else if(nom==='Dépôt'&&estCam(d)){
  body=`<div class="note n-info">Relevez ce que la personne a déposé et le véhicule filmé : ces informations adaptent les constatations et les renseignements à l'étape suivante.</div>
  <div class="f"><label>Nombre de sacs déposés par la personne</label>${stepNb('nbSacCam',nbPos(d.nbSacCam),0)}<div style="font-size:12px;color:var(--muted);margin-top:3px">0 s'il n'y a que des encombrants.</div></div>
  <div class="f"><label for="encCam">Encombrants déposés (facultatif)</label><input type="text" id="encCam" data-k="encCam" value="${esc(d.encCam)}" placeholder="ex. un matelas, deux chaises, un frigo"></div>
  <div class="lbl">Véhicule</div>${champPlaque(d)}`;
 }else if(nom==='Dépôt'){
  const ph=r=>d.photos.map((p,k)=>rolePh(d,p,k)===r?k+1:0).filter(Boolean);
  body=`<div class="note n-info">Décrivez le dépôt et l'endroit exact où le document personnel a été trouvé. Ces informations sont écrites dans la fiche du constat (photos exportées, « Copier la fiche ») et vous pourrez les ajouter aux constatations à l'étape suivante.</div>
  <div class="card" style="margin-bottom:10px;font-size:12.5px"><b>Photos désignées</b> (étape Photos, menu sous chaque photo)<br>Vue générale : ${ph('generale').length?'photo '+ph('generale').join(', '):'<b style="color:var(--red)">aucune</b>'}<br>Document personnel : ${ph('document').length?'photo '+ph('document').join(', '):d.sansDocument?'aucun document':'<b style="color:var(--red)">aucune</b>'}</div>
  <div class="f"><label for="depNature">Nature et composition du dépôt</label><textarea id="depNature" data-k="depNature" rows="3" placeholder="ex. 3 sacs poubelle noirs, des cartons pliés, un seau de peinture…">${esc(d.depNature)}</textarea></div>
  ${estSacC(d)?formSacC(d):`${chkHtml('sansDocument',!!d.sansDocument,'Aucun document personnel trouvé','Cochez seulement si rien ne permet d\'identifier l\'auteur')}
  ${d.sansDocument?'':`<div class="f"><label for="docType">Type de document trouvé</label><input type="text" id="docType" data-k="docType" list="doctypes" value="${esc(d.docType)}" placeholder="ex. courrier, facture, étiquette de colis…"><datalist id="doctypes">${['courrier','facture','étiquette de colis','ticket de caisse','extrait de compte','enveloppe','emballage avec étiquette d\'adresse','document administratif'].map(o=>`<option value="${esc(o)}">`).join('')}</datalist></div>
  <div class="f"><label for="docSac">Sac ou élément où il a été trouvé</label><input type="text" id="docSac" data-k="docSac" value="${esc(d.docSac)}" placeholder="ex. sac blanc à liens rouges"></div>
  <div class="f"><label for="docPosSac">Position de ce sac dans le dépôt</label><input type="text" id="docPosSac" data-k="docPosSac" value="${esc(d.docPosSac)}" placeholder="ex. au pied du tas, côté rue"></div>
  <div class="f"><label for="docEndroit">Endroit exact du document</label><input type="text" id="docEndroit" data-k="docEndroit" value="${esc(d.docEndroit)}" placeholder="ex. au fond du sac, mélangé aux déchets"></div>`}`}`;
 }else if(nom==='Mégot'){
  body=`<div class="note n-info">Ces relevés vont dans la fiche du constat (photos exportées, « Copier la fiche ») et vous pourrez les ajouter aux constatations à l'étape suivante.</div>
  <div class="f"><label for="megLieu">Où le mégot a-t-il été jeté ?</label><select id="megLieu" data-k="megLieu"><option value=""></option>${MEG_LIEUX.map(([v,l])=>`<option value="${v}" ${d.megLieu===v?'selected':''}>${l}</option>`).join('')}</select></div>
  ${d.megLieu?`<div class="note n-warn">L'endroit change l'infraction. Vérifiez que l'infraction choisie correspond : « ${esc([i.titre,i.sous].filter(Boolean).join(' – '))} »${i.art?`<br><span style="font-size:11.5px">${esc(i.art)}</span>`:''}. Sinon, revenez au choix de l'infraction.</div>`:''}
  ${ouiNon('megRamasse',d.megRamasse,'Le contrevenant a-t-il ramassé son mégot ?')}
  ${ouiNon('megCendrier',d.megCendrier,'Un cendrier portatif lui a-t-il été remis ?')}
  <div class="f"><label for="megAttitude">Attitude générale du contrevenant (facultatif)</label><input type="text" id="megAttitude" data-k="megAttitude" list="attitudes" value="${esc(d.megAttitude)}" placeholder="ex. calme et coopérant"><datalist id="attitudes">${['calme et coopérant','poli','indifférent','conteste les faits','agressif verbalement','refuse de collaborer'].map(o=>`<option value="${esc(o)}">`).join('')}</datalist></div>
  <div class="f"><label for="megDiscussion">Faits marquants de la discussion (facultatif)</label><textarea id="megDiscussion" data-k="megDiscussion" rows="4" placeholder="Propos tenus, explications données, réaction…">${esc(d.megDiscussion)}</textarea></div>`;
 }else if(nom==='Personne'&&i.modele){
  const extras=(i.champs||[]).filter(c=>!CHAMPS_CONNUS.has(c)),vus=new Set();
  body=`<div class="note n-warn">Données <b>fictives</b> uniquement dans cette version de test (pas de vrai nom, pas de vrai numéro de registre national).</div>
  <a class="fill" href="${esc(URL_DIV)}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;justify-content:center;gap:8px;border-color:var(--blue);color:var(--blue);text-decoration:none">Ouvrir la DIV (nouvel onglet)</a>
  <a class="fill" href="${esc(URL_BCE)}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;justify-content:center;gap:8px;border-color:var(--blue);color:var(--blue);text-decoration:none">Ouvrir la BCE (entreprises, nouvel onglet)</a>
  ${boutonImport()}
  ${(i.champs||[]).includes('Plaque_DIV')?`<div class="lbl">Véhicule</div>${champPlaque(d)}`:''}
  ${estEntreprise(d)?`<div class="lbl">${esc(i.personne)}</div>${champsBce(d,true)}<div class="note n-info" style="margin-top:6px">Le nom de la personne est facultatif pour une entreprise. L'adresse ci-dessous est celle reprise dans le Word (siège, lu sur la capture BCE).</div><div class="lbl" style="margin-top:6px">Personne (facultatif) et adresse</div>`:`<div class="lbl">${esc(i.personne)}</div>`}
  <div class="row"><div class="f" style="flex:0 0 34%"><label for="pCiv">Civilité</label><select id="pCiv" data-k="pCiv"><option value=""></option>${['Madame','Monsieur'].map(c=>`<option ${d.pCiv===c?'selected':''}>${c}</option>`).join('')}</select></div><div class="f"><label for="pNaiss">Date de naissance</label><input type="date" id="pNaiss" data-k="pNaiss" value="${esc(d.pNaiss)}"></div></div>
  <div class="row"><div class="f"><label for="pNom">Nom</label><input type="text" id="pNom" data-k="pNom" value="${esc(d.pNom)}"></div>${estEntreprise(d)?'':`<div class="f"><label for="pPrenom">Prénom</label><input type="text" id="pPrenom" data-k="pPrenom" value="${esc(d.pPrenom)}"></div>`}</div>
  <div class="row"><div class="f"><label for="pRue">Rue</label><input type="text" id="pRue" data-k="pRue" value="${esc(d.pRue!=null?d.pRue:d.pAdresse)}"></div><div class="f" style="flex:0 0 28%"><label for="pNumA">N°</label><input type="text" id="pNumA" data-k="pNumA" value="${esc(d.pNumA||'')}" placeholder="ex. 12/3"></div></div>
  <div class="f"><label for="pVille">Code postal et localité</label><input type="text" id="pVille" data-k="pVille" value="${esc(d.pVille)}" placeholder="ex. 7500 Tournai"></div>
  ${!estEntreprise(d)&&RE_DEPUIS.test(d.constatBase||'')?`<div class="f"><label for="pDepuis">Domicilié à cette adresse depuis le</label><input type="date" id="pDepuis" data-k="pDepuis" value="${esc(d.pDepuis)}"><div style="font-size:12px;color:var(--muted);margin-top:3px">Date de la ligne 020 (ADR) du Registre national pour l'adresse actuelle ; reprise par l'import.</div></div>`:''}
  ${estEntreprise(d)?'':`<div class="f"><label for="pRN">N° de registre national (fictif)</label><input type="text" id="pRN" data-k="pRN" value="${esc(d.pRN)}" inputmode="numeric"></div>`}
  ${estEntreprise(d)?'':champsBce(d)}
  ${extras.length?`<div class="lbl" style="margin-top:6px">Autres champs de ce modèle</div>${['papa','maman'].filter(g=>champsPar(d,g).some(c=>roleParent(c))).map(g=>blocParent(d,g)).join('')}${extras.filter(c=>!(parDe(c)&&['pCiv','pNom','pPrenom','pNaiss','pNaissJ','pNaissM','pNaissA','pRN'].includes(roleParent(c)))).map(c=>{const g=devinerExtra(c,d),v=(d.extra||{})[c]||'';return `<div class="f"><label for="x_${esc(c)}">${esc(libChamp(c))}</label><input type="text" id="x_${esc(c)}" data-x="${esc(c)}" value="${esc(v)}" placeholder="${esc(g?'Repris de la saisie : '+g:'')}"></div>`}).join('')}`:''}`;
 }else if(nom==='Personne'){
  body=`<div class="note n-warn">Données <b>fictives</b> uniquement dans cette version de test (pas de vrai nom, pas de vrai numéro de registre national).</div>
  ${boutonImport()}
  <div class="lbl">${esc(i.personne||'Personne')}</div>
  <div class="row"><div class="f"><label for="pNom">Nom</label><input type="text" id="pNom" data-k="pNom" value="${esc(d.pNom)}"></div><div class="f"><label for="pPrenom">Prénom</label><input type="text" id="pPrenom" data-k="pPrenom" value="${esc(d.pPrenom)}"></div></div>
  <div class="f"><label for="pAdresse">Adresse</label><input type="text" id="pAdresse" data-k="pAdresse" value="${esc(d.pAdresse)}"></div>
  ${i.document?`<div class="f"><label for="docDesc">Document / identifiant retrouvé</label><input type="text" id="docDesc" data-k="docDesc" value="${esc(d.docDesc)}" placeholder="ex. un courrier au nom de…"></div>`:''}${champsBce(d)}`;
 }else if(nom==='Constatations'&&i.modele){
  majConstatSacC(d);majRens(d);
  body=`${adapteConstat(d)?(d.constatMain?`<div class="note n-warn">Vous avez modifié ce texte à la main : il n'est plus mis à jour d'après vos relevés du dépôt. <button class="hbtn" id="reappsac" style="margin-left:6px;color:var(--blue);border-color:#C8D7EA;background:#fff">Réappliquer mes relevés (écrase mes modifications)</button></div>`:'<div class="note n-info">Le texte est adapté à vos relevés (sacs, documents, nom de la personne). Relisez-le.</div>'):''}<div class="note n-info">Textes repris de votre modèle « ${esc(i.sous)} ». Relisez-les et adaptez-les à ce constat : rien d'un ancien dossier ne doit rester. Les mentions entre « » (ex. «Plaque_DIV») sont remplacées par vos saisies dans le Word.</div>
  ${/…|\.{4,}/.test(d.constatModele||'')?'<div class="note n-warn">Le texte contient des pointillés à compléter.</div>':''}
  <div class="f"><label for="cm">Constatations / informations</label><textarea id="cm" data-k="constatModele" rows="8">${esc(d.constatModele)}</textarea></div>
  ${texteReleves(d)?`<div class="card" style="margin-bottom:10px;font-size:12.5px"><b>Vos relevés ${estDepot(d)?'du dépôt':'(mégot)'}</b><br>${esc(texteReleves(d))}<br><button class="hbtn" style="color:var(--blue);border-color:#C8D7EA;background:#fff;margin-top:6px" id="ajdepot">Ajouter à la fin des constatations</button></div>`:''}
  ${d.rensModele!=null&&(i.champs||[]).length?`<div class="f"><label for="rm">Renseignements</label><textarea id="rm" data-k="rensModele" rows="4">${esc(d.rensModele)}</textarea></div>${d.rensAdapte?(d.rensMain?`<div class="note n-warn">Vous avez modifié ce paragraphe à la main : les dates de ramassage ne sont plus mises à jour. <button class="hbtn" id="reapprens" style="margin-left:6px;color:var(--blue);border-color:#C8D7EA;background:#fff">Recalculer les dates (écrase mes modifications)</button></div>`:(/\b(?:monsieur|madame)\s+X\b/i.test(d.rensBase||'')?'<div class="note n-info">Le nom (monsieur / madame) est repris de la personne identifiée saisie à l\'étape Personne : vérifiez-le.</div>':kindDepot(d)==='bav'&&!d.rensIpalle&&!RE_RAMASS.test(d.rensBase||'')?'<div class="note n-info">La phrase sur les documents retrouvés (ancien dossier) a été retirée : seul reste « dépôts récurrents à cet endroit ».</div>':estCam(d)&&!d.rensIpalle&&!RE_RAMASS.test(d.rensBase||'')?'<div class="note n-info">La plaque du véhicule est reprise de votre saisie (étape Dépôt) : vérifiez-la.</div>':d.rensIpalle?'<div class="note n-info">Rue, zone et dates repris du calendrier Ipalle d\'après la rue et la date des faits ('+esc(fr(d.date))+') : vérifiez-les.</div>':'<div class="note n-info">Ramassage à Tournai : le vendredi. Les deux dates sont calculées d\'après la date des faits ('+esc(fr(d.date))+') : vérifiez-les (jour férié, ramassage déplacé…).</div>')):''}${blocIpalle(d)}`:''}
  ${chkHtml('texteRelu',!!d.texteRelu,'J\'ai relu et adapté ces textes à ce constat','Obligatoire avant de produire le Word')}`;
 }else if(nom==='Constatations'){
  if(i.statut==='a_integrer'){
   body=`<div class="note n-warn"><b>Texte du modèle pas encore intégré.</b> Rédigez la constatation pour tester le parcours. Les phrases du modèle seront reprises mot pour mot dès réception.</div>
   <div class="f"><label for="cl">Constatation</label><textarea id="cl" data-k="constatLibre" placeholder="Décrivez ce que vous avez constaté">${esc(d.constatLibre)}</textarea></div>`;
  }else{
   body=`<div class="card" style="margin-bottom:12px"><div class="lbl">Phrase du modèle</div>${esc(i.verbe||'avons constaté')} ${esc(i.constat).replace('{choix}','<b>'+esc((d.choix||{})[i.choix&&i.choix.k]||'…')+'</b>')}</div>`;
   if(i.choix) body+=`<div class="f"><label for="choix">${esc(i.choix.label)}</label><select id="choix" data-choix="${esc(i.choix.k)}"><option value="">— choisir —</option>${i.choix.options.map(o=>`<option ${((d.choix||{})[i.choix.k])===o?'selected':''}>${esc(o)}</option>`).join('')}</select></div>`;
  }
  if(d.mat==='statio'&&d.heure2) body+=chkHtml('p2Phrase',p2Actif(d),`Second passage à ${esc(heureTxt(d.heure2))} : véhicule toujours au même endroit`,'« Lors d’un second passage à '+esc(heureTxt(d.heure2))+', le véhicule se trouvait toujours au même endroit. » <span style="color:var(--orange)">(phrase proposée par l\'appli, à valider par la hiérarchie)</span>');
  if(i.conf&&i.conf.length) body+=`<div class="lbl" style="margin-top:4px">À confirmer (cochées d'office : décochez ce qui n'est pas exact, une phrase décochée n'apparaît pas dans le constat)</div>`+i.conf.map(c=>chkHtml('conf.'+c.k,confOn(d,c.k),esc(c.label),'« '+esc(c.txt)+' »')).join('');
  if(texteReleves(d))body+=`<div class="card" style="margin:8px 0;font-size:12.5px"><b>Vos relevés ${estDepot(d)?'du dépôt':'(mégot)'}</b><br>${esc(texteReleves(d))}<br><button class="hbtn" style="color:var(--blue);border-color:#C8D7EA;background:#fff;margin-top:6px" id="ajdepot">Ajouter ${i.statut==='a_integrer'?'à la constatation':'au complément'}</button></div>`;
  body+=`<div class="f" style="margin-top:8px"><label for="cpl">Complément (facultatif)</label><textarea id="cpl" data-k="complement" placeholder="Précision éventuelle, ajoutée après les constatations">${esc(d.complement)}</textarea></div>`;
 }else{
  body=apercu();
 }
 const last=st===ST.length-1;
 const nextLbl=nom==='Photos'&&!d.type?'Choisir l\'infraction':'Suivant';
 return `<button class="back" data-go="redac">${ic('back')}Mes constats · ${esc(MAT[d.mat].nom)}${d.type?' · '+esc(i.titre):''}</button>
  <div class="steps">${bars}</div><div class="stl"><span>Étape ${st+1} / ${ST.length}</span><b>${nom}</b></div>
  <div class="scr">${['Faits','Lieu','Dépôt','Mégot','Personne'].includes(nom)?'<button class="fill" id="fill">Remplir les champs vides avec des données fictives</button>':''}${body}</div>
  <div class="bar">${st>0?'<button class="btn bs2" id="prev">Précédent</button>':''}${last?'<button class="btn bs2" id="word">Télécharger le Word</button><button class="btn bp" id="save">Enregistrer</button>':`<button class="btn bp" id="next">${nextLbl}</button>`}</div>`;
}
const boutonImport=()=>`<button class="fill" id="import" style="border-color:var(--blue);color:var(--blue)">Importer depuis une capture ou une photo (RN, DIV, BCE, carte d'identité, permis)</button>`;
const champsBce=(d,toujours)=>toujours||d.bceNum||d.bceNom?`<div class="lbl" style="margin-top:6px">Entreprise (BCE)</div><div class="row"><div class="f"><label for="bceNum">N° d'entreprise</label><input type="text" id="bceNum" data-k="bceNum" value="${esc(d.bceNum||'')}"></div></div><div class="f"><label for="bceNom">Dénomination</label><input type="text" id="bceNom" data-k="bceNom" value="${esc(d.bceNom||'')}"></div>`:'';
function blocP2(d){const r=rappelDe(d.id);
 return `<div class="lbl" style="margin-top:10px">Second passage (doute chargement / déchargement)</div>
 <div class="row"><div class="f"><label for="heure2">Heure du second passage</label><input type="time" id="heure2" data-k="heure2" value="${esc(d.heure2||'')}"></div><div class="f"><label>&nbsp;</label><button type="button" class="btn bs2" id="p2now">Maintenant</button></div></div>
 ${d.heure2?'<p class="lead">La phrase du second passage est ajoutée d\'office aux constatations (vous pouvez la décocher à l\'étape Constatations).</p>':r&&!r.fait?`<div class="note n-info" style="display:flex;gap:8px;align-items:center"><span style="flex:1">Rappel prévu à <b>${esc(hm(r.due))}</b> (${RAPPEL_MIN} min après la photo principale). Gardez l'appli ouverte : un téléphone verrouillé peut retarder le rappel.</span><button type="button" class="btn bs2" id="rapoff" style="flex:0 0 auto;min-height:36px">Annuler</button></div>`:`<button type="button" class="fill" id="rapon">Me rappeler le second passage dans ${RAPPEL_MIN} min</button>`}`}
// --- Renseignements : calendrier Ipalle (zone de la rue de l'infraction, collectes avant / après la date des faits) ---
const IP=()=>window.AppSacIpalle;
const ipType=d=>d.ipType||(estCarton(d)||/carton|papier/i.test([(infD(d)||{}).titre,(infD(d)||{}).sous,d.modele].join(' '))?'cart':'pmc');
const frD=x=>x?String(x.getDate()).padStart(2,'0')+'/'+String(x.getMonth()+1).padStart(2,'0')+'/'+x.getFullYear():'—';
function ipCalcul(d){
 const A=IP();if(!A)return null;const zs=A.zonesDeRue(d.rue,d.ville);
 const z=zs.find(x=>x.zone===d.ipZone)||(zs.length===1?zs[0]:null);
 const c=z&&d.date?A.collectesAutour(z.zone,ipType(d),d.date):null;
 return {zs,z,c};
}
function blocIpalle(d){
 const A=IP();if(!A||!A.concerneIpalle(d.rensModele))return'';
 const {zs,z,c}=ipCalcul(d);let h='';
 if(!d.rue)h='<div class="note n-warn">Indiquez d\'abord la rue de l\'infraction (étape Lieu).</div>';
 else if(!zs.length)h=`<div class="note n-warn">« ${esc(d.rue)} » est introuvable dans le calendrier Ipalle de Tournai : vérifiez le nom de la rue ou la zone sur le calendrier.</div>`;
 else{
  if(zs.length>1)h+=`<div class="f"><label for="ipzone">Cette rue est partagée entre plusieurs zones : choisissez</label><select id="ipzone"><option value="">— choisir —</option>${zs.map(x=>`<option value="${esc(x.zone)}" ${z&&z.zone===x.zone?'selected':''}>Zone ${esc(x.zone)}${x.precision?' — '+esc(x.precision):''} (${esc(x.commune)})</option>`).join('')}</select></div>`;
  else h+=`<div style="font-size:13px">${esc(z.rue)} (${esc(z.commune)}) : <b>zone ${esc(z.zone)}</b>${z.precision?' — '+esc(z.precision):''}</div>`;
  if(z&&!d.date)h+='<div class="note n-warn">Date des faits manquante : elle est reprise de la photo principale.</div>';
  if(z&&c){
   if(!c.avant||!c.apres)h+=`<div class="note n-warn">Calendrier ${esc(c.annees.join(' et '))} seulement : ${!c.avant?'pas de collecte connue avant':'pas de collecte connue après'} le ${esc(fr(d.date))}.</div>`;
   h+=`<div style="font-size:13px;margin-top:4px">Collecte précédente : <b>${frD(c.avant)}</b> · suivante : <b>${frD(c.apres)}</b></div>`;
  }
 }
 const t=ipType(d);
 return `<div class="card" style="margin-bottom:10px;font-size:12.5px"><b>Calendrier Ipalle</b> <span style="color:var(--muted)">(rue de l'infraction et date de la photo principale)</span>
 <div class="f" style="margin-top:6px"><label for="iptype">Collecte</label><select id="iptype"><option value="pmc" ${t==='pmc'?'selected':''}>PMC</option><option value="cart" ${t==='cart'?'selected':''}>Papiers / cartons</option></select></div>
 ${h}${z&&c&&(c.avant||c.apres)?'<button class="hbtn" style="color:var(--blue);border-color:#C8D7EA;background:#fff;margin-top:6px" id="ipadj">Ajuster la rue, la zone et les dates du paragraphe</button>':''}</div>`;
}
function ajusterIpalle(){
 const d=S.d,A=IP(),r=ipCalcul(d);if(!A||!r||!r.z||!r.c)return toast('Zone ou date manquante');
 const o=A.ajusterTexte(d.rensModele,optsIpalle(d,r));
 if(o.texte!==d.rensModele){d.rensModele=o.texte;d.texteRelu=false}
 render();toast(o.manques.length?'Non trouvé dans le texte : '+o.manques.join(', ')+'. Relisez le paragraphe.':'Paragraphe ajusté : relisez-le');
}
function chkHtml(k,on,t,s){return `<label class="chk ${on?'on':''}"><input type="checkbox" data-k="${k}" ${on?'checked':''}><div><div class="t">${t}</div><div class="s">${s}</div></div></label>`}

/* ── Complétude : chaque point du modèle, avec lien « Corriger » ── */
function completude(d){
 const i=infD(d)||{}, ST=steps(d), at=n=>ST.indexOf(n);
 const it=[];
 const sansPh=d.mat!=='statio'&&!!d.sansPhoto&&!(d.photos||[]).length;
 it.push([d.photos&&d.photos.length>0||sansPh,sansPh?'Constat sans photo (force probante)':'Au moins une photo de la preuve',d.photos&&d.photos.length?`${d.photos.length} photo(s)`:sansPh?'Choix de l\'agent':'Obligatoire',at('Photos')]);
 it.push([!!d.type,'Infraction choisie','','infraction']);
 it.push([!!d.date&&!!d.heure,'Date et heure des faits',(l=>l.length?'Manque : '+l.join(', '):'')([!d.date&&'date',!d.heure&&'heure'].filter(Boolean)),at('Faits')]);
 it.push([true,'Agent(s) sur le PV',nomPV()+(d.agent2?' et '+agent2PV(d)+' (absent à la clôture)':' seul. Ajoutez le second agent s\'il était présent.'),at('Agents'),true]);
 if(d.mat==='statio'){
  it.push([!!d.plaque,'Immatriculation',d.plaque&&!plaqueOk(d.plaque,d.plaqueBrut)?'Format inhabituel, à vérifier':'',at('Faits')]);
  it.push([!!d.marque,'Marque du véhicule','',at('Faits')]);
  if(estP2(d))it.push([!!d.heure2,'Heure du second passage',d.heure2?(p2Actif(d)?'Phrase ajoutée aux constatations':'Phrase non cochée : absente du PV'):'Pour lever le doute chargement / déchargement',at('Faits'),!d.heure2||!p2Actif(d)]);
 }
 it.push([!!d.rue&&!!d.num,'Lieu complet (rue et n°)',(l=>l.length?'Manque : '+l.join(', '):'')([!d.rue&&'rue',!d.num&&'n°'].filter(Boolean)),at('Lieu')]);
 if(d.mat!=='statio'){
  const manque=l=>l.length?'Manque : '+l.join(', '):'';
  if(estEntreprise(d)){
   const exR=r=>{const c=(i.champs||[]).find(c=>!CHAMPS_CONNUS.has(c)&&roleExtra(c)===r);return c?String((d.extra||{})[c]||''):''};
   const nomE=nomEntreprise(d)||exR('nom'),adr=adresseP(d)||exR('adr');
   const mq=[!nomE&&'dénomination',!(d.bceNum||exR('num'))&&'n° d\'entreprise',!adr&&'adresse',!(d.pVille||exR('ville'))&&'code postal et localité'].filter(Boolean);
   it.push([!mq.length,'Entreprise : dénomination, n° et adresse',manque(mq)||[nomE,d.bceNum].filter(Boolean).join(' · '),at('Personne')]);
   it.push([!!(d.pNom||d.pPrenom),'Personne de l\'entreprise (facultatif)',d.pNom||d.pPrenom?[d.pNom,d.pPrenom].filter(Boolean).join(' '):'Non renseignée : rien n\'est ajouté au PV',at('Personne'),true]);
  }else{
   const mq=[!d.pNom&&'nom',!(i.modele?adresseP(d):d.pAdresse)&&'adresse',i.modele&&!d.pVille&&'code postal et localité'].filter(Boolean);
   it.push([!mq.length,'Identité et adresse de la personne',manque(mq),at('Personne')]);
  }
  if(RE_DEPUIS.test(d.constatBase||'')&&!estEntreprise(d))it.push([!!d.pDepuis,'Date d\'inscription à l\'adresse (ligne 020 du Registre national)','Étape Personne',at('Personne')]);
  if(i.modele&&(i.champs||[]).includes('Plaque_DIV'))it.push([!!d.plaque,'Immatriculation du véhicule',d.plaque&&!plaqueOk(d.plaque,d.plaqueBrut)?'Format inhabituel, à vérifier':'',at('Personne')]);
  if(i.modele){it.push([!i.absent,'Modèle Word présent sur cet appareil',i.absent?'Rechargez le modèle':'',null]);it.push([!!d.texteRelu&&!!d.constatModele,'Textes relus et adaptés','',at('Constatations')]);}
  if(estDepot(d)){const r=d.photos.map((p,k)=>rolePh(d,p,k));
   if(!sansPh)it.push([r.includes('generale'),'Photo de la vue générale désignée','Menu sous la photo',at('Photos')]);
   it.push([!!d.depNature,'Nature et composition du dépôt','',at('Dépôt')]);
   if(estBav(d))it.push([nbPos(d.nbSacC)+nbPos(d.nbSacNC)+nbPos(d.nbCarton)+nbPos(d.nbPMC)>0,'Sacs ou cartons du dépôt','Au moins un',at('Dépôt')]);
   if(estSacC(d)){if(!sansPh)it.push([r.includes('document'),'Photo du document personnel désignée','Menu sous la photo',at('Photos')]);
    docsDe(d).forEach((x,k)=>it.push([!!(x.pos&&x.endroit),'Document'+(docsDe(d).length>1?' n° '+(k+1):'')+' : position du '+contDoc(x,d)+' et endroit exact',(l=>l.length?'Manque : '+l.join(', '):'')([!x.pos&&'position du '+contDoc(x,d),!x.endroit&&'endroit du document'].filter(Boolean)),at('Dépôt')]));}
   else if(!d.sansDocument){if(!sansPh)it.push([r.includes('document'),'Photo du document personnel désignée','Menu sous la photo',at('Photos')]);
    it.push([!!d.docType,'Type de document trouvé','',at('Dépôt')]);
    it.push([!!(d.docSac&&d.docPosSac&&d.docEndroit),'Sac, position dans le dépôt et endroit du document',(l=>l.length?'Manque : '+l.join(', '):'')([!d.docSac&&'sac',!d.docPosSac&&'position du sac',!d.docEndroit&&'endroit du document'].filter(Boolean)),at('Dépôt')]);}
  }
  if(estCam(d)){it.push([nbPos(d.nbSacCam)>0||!!(d.encCam||'').trim(),'Sacs déposés ou encombrants','Étape Dépôt',at('Dépôt')]);it.push([!!d.plaque,'Plaque du véhicule filmé','Étape Dépôt',at('Dépôt')])}
  if(estMegot(d)){
   it.push([!!d.megLieu,'Endroit où le mégot a été jeté (avaloir ou voie publique)','Il change l\'infraction : vérifiez votre choix',at('Mégot')]);
   it.push([!!d.megRamasse,'Mégot ramassé ou non','',at('Mégot')]);
   it.push([!!d.megCendrier,'Cendrier portatif remis ou non','',at('Mégot')]);
   it.push([true,'Attitude du contrevenant (facultatif)',d.megAttitude?'':'Non renseignée : rien n\'est ajouté au PV',at('Mégot')]);
   it.push([true,'Faits marquants de la discussion (facultatif)',d.megDiscussion?'':'Non renseignés : rien n\'est ajouté au PV',at('Mégot')]);
  }
  if(i.document) it.push([!!d.docDesc,'Document / identifiant retrouvé','',at('Personne')]);
 }
 const libre=i.statut==='a_integrer';
 if(libre) it.push([!!d.constatLibre,'Constatation rédigée','',at('Constatations')]);
 if(i.choix) it.push([!!(d.choix||{})[i.choix.k],i.choix.label,'',at('Constatations')]);
 (i.conf||[]).forEach(c=>it.push([confOn(d,c.k),'Confirmé : '+c.label,'Non coché : la phrase n\'apparaît pas',at('Constatations'),true]));
 it.push([true,'Numéro de constat',d.numero?'':'Attribué automatiquement au téléchargement du Word',null]);
 if(i.modele)it.push([true,'Article et textes repris de votre modèle','',null,true]);else it.push([i.statut==='valide','Texte juridique validé par la hiérarchie',i.statut==='issu_modele'?'Repris du modèle, pas encore vérifié':i.statut==='a_integrer'?'Texte du modèle à intégrer':'Base légale à fournir',null,true]);
 return {items:it,manque:it.filter(x=>!x[4]&&!x[0]).length};
}
const V=(v,miss)=>v?`<span class="v">${esc(v)}</span>`:`<span class="x">${miss}</span>`;
function agentsPhrase(d){return d.agent2?'agents constatateurs communaux légalement désignés':'agent constatateur communal légalement désigné'}
function constatTexte(d){
 const i=infD(d)||{},libre=i.statut==='a_integrer';
 if(i.modele)return coupeMesures(d.constatModele||'');
 const c=libre?(d.constatLibre||''):(i.choix?String(i.constat).replace('{choix}',(d.choix||{})[i.choix.k]||'…'):(i.constat||''));
 return [i.intro||'Aux jour, heure et adresse mentionnés supra, en service sur notre territoire,',i.verbe||'avons constaté',c,phraseP2(d),confTxt(d),d.complement||''].filter(Boolean).join(' ');
}
/* Phrases « à confirmer » (Piet, 23/12) : cochées d'office ; l'agent décoche ce qui n'est pas exact (décision enregistrée = false, respectée). */
const confOn=(d,k)=>(d.conf||{})[k]!==false;
function confTxt(d){const i=infD(d)||{};return (i.conf||[]).filter(c=>confOn(d,c.k)).map(c=>c.txt).join(' ')}
function paper(d,brut){
 const i=infD(d)||{titre:'',conf:[]},two=!!d.agent2;
 const Vv=brut?((v,m)=>v?esc(v):'['+m+']'):V;
 const libre=i.statut==='a_integrer';
 const constat=libre?Vv(d.constatLibre,'constatation à saisir'):(i.choix?esc(i.constat).replace('{choix}',Vv((d.choix||{})[i.choix.k],'panneau à choisir')):esc(i.constat||''));
 const cpl=d.complement?' '+Vv(d.complement):'';
 const agents=`<b>${Vv(nomPV())}</b>${two?', et '+Vv(agent2PV(d)):''}`;
 const lieu=`${Vv(villePV(d.ville))}<br>${Vv(d.rue,'rue')},<br>${esc(d.qual)} ${d.num?esc(d.num):''}`;
 const annexes=d.photos&&d.photos.length?`${d.photos.length} photographie(s)`:'Néant';
 const sign=d.mat==='statio'?`<p><b>${Vv(nomPV())}</b>, Agent constatateur communal${two?' et '+Vv(agent2PV(d))+' absent à la clôture':''}.</p>`
  :`<p>${Vv(MOI)}, Agent constatateur${two?'<br>'+Vv(agent2PV(d))+', Agent constatateur (absent à la clôture)':''}.</p>`;
 if(d.mat==='statio') return `<h3>RAPPORT ADMINISTRATIF D’INFRACTION</h3><div class="sub">CODE DE LA ROUTE (A.R du 01/12/75)</div>
  <div class="ref">Réf. ${Vv(d.numero,'n° à attribuer')}</div>
  <p>Nous, ${agents}, ${agentsPhrase(d)} par la Ville de Tournai en vertu de l’article 21 §1er de la Loi du 24 juin 2013 relative aux sanctions administratives communales, certifions avoir constaté, sur base de l’article 250 du Règlement Général de Police de la Ville de Tournai, l’infraction routière suivante aux lieux, date et heure mentionnées ci-après :</p>
  <div class="grid2" style="margin:10px 0"><div><b>MOMENT DES FAITS</b>${Vv(fr(d.date),'date')} à ${Vv(d.heure,'heure')}</div><div><b>IMMATRICULATION DU VEHICULE</b>${Vv(plaqueD(d),'à saisir')}</div>
   <div><b>LIEU DES FAITS</b>${lieu}</div><div><b>MARQUE/MODELE</b>${Vv(d.marque,'à saisir')}</div></div>
  <h4>INFRACTION</h4><p>${INTRO_SA}</p>
  <p><b>${i.art?esc(i.art):Vv('','article à fournir par la hiérarchie')}</b></p>
  <p class="cit">${i.cit?i.cit:Vv('','citation à fournir')}</p>
  <h4>INFORMATIONS – CONSTATATIONS</h4>
  <p>${esc(i.intro||'Aux jour, heure et adresse mentionnés supra, en service sur notre territoire,')} ${esc(i.verbe||'avons constaté')} ${constat}${phraseP2(d)?' '+(brut?esc(phraseP2(d)):`<span class="c">${esc(phraseP2(d))}</span>`):''} ${esc(confTxt(d))}${cpl}</p>
  <h4>ANNEXE(S)</h4><p>Photographie(s) du véhicule en infraction</p>
  <p style="margin-top:12px">Dont acte clos le ${Vv(fr(d.cloture),'date')} et transmis au Fonctionnaire Sanctionnateur de Tournai.</p>${sign}`;
 if(i.modele){const [ny,nm,nj]=(d.pNaiss||'').split('-');return `<h3>RAPPORT ADMINISTRATIF n° ${Vv(d.numero,'n° à attribuer')}</h3><div class="sub">${esc(MAT[d.mat].nom.toUpperCase())}</div>
  <h4>MOMENT DE LA CONSTATATION</h4><p>${Vv(fr(d.date),'date')} à ${Vv(d.heure,'heure')}</p>
  <h4>LIEU DE LA CONSTATATION</h4><p>${Vv(villePV(d.ville))}, ${Vv(d.rue,'rue')}${d.num?', '+esc(d.num):''}</p>
  <p>Nous, ${agents}, …</p><p><b>${i.art?esc(i.art):Vv('','ligne d\'infraction du modèle')}</b></p>
  <h4>${esc(i.personne)} :</h4>${estEntreprise(d)?`<p>Dénomination : ${Vv(nomEntreprise(d)||d.pNom,'dénomination')}<br>N° d'entreprise : ${Vv(d.bceNum,'n°')}<br>Adresse : ${Vv(adresseP(d),'adresse')}, ${Vv(d.pVille,'localité')}</p>`:`<p>${Vv(d.pCiv,'civilité')} : ${Vv([d.pNom,d.pPrenom].filter(Boolean).join(' '),'identité')}, né(e) le ${Vv(nj?`${nj}/${nm}/${ny}`:'','date')} et domicilié(e) à ${Vv(adresseP(d),'adresse')} à ${Vv(d.pVille,'localité')}<br>RN n° : ${Vv(d.pRN,'RN')}</p>`}
  <h4>CONSTATATIONS/INFORMATIONS</h4><p style="white-space:pre-wrap">${Vv(jetons(d.constatModele,d),'texte à relire')}</p>
  ${d.rensModele?`<h4>RENSEIGNEMENTS</h4><p style="white-space:pre-wrap">${esc(jetons(d.rensModele,d))}</p>`:''}
  <p style="margin-top:12px">Dont acte clos le ${Vv(fr(d.cloture),'date')} et transmis au Fonctionnaire Sanctionnateur de Tournai (original).</p><p>${Vv(nomPV())}, Agent Constatateur${d.agent2?' et '+Vv(agent2PV(d))+' absent à la clôture':''}</p>
  <p class="note" style="margin-top:8px">Aperçu résumé : le Word reprend votre modèle tel quel (citation de l'article, mise en page).</p>`}
 const ent=d.mat==='rgp'?`<h3>RAPPORT ADMINISTRATIF n° ${Vv(d.numero,'n° à attribuer')}</h3><div class="sub">REGLEMENT GENERAL DE POLICE – SANCTIONS ADMINISTRATIVES COMMUNALES</div>`
  :`<h3>PROCES-VERBAL D’INFRACTION – ${Vv(d.numero,'n° à attribuer')}</h3><div class="sub">Délinquance environnementale</div>`;
 return `${ent}<p class="note" style="margin:8px 0">Mise en page provisoire : le texte complet du modèle sera intégré à réception.</p>
  <p>Nous, ${agents}, agent(s) constatateur(s).</p>
  <div class="grid2" style="margin:10px 0"><div><b>MOMENT DES FAITS</b>${Vv(fr(d.date),'date')} à ${Vv(d.heure,'heure')}</div><div><b>LIEU DES FAITS</b>${lieu}</div>
   <div><b>${esc(i.personne||'PERSONNE')}</b>${Vv([d.pNom,d.pPrenom].filter(Boolean).join(' '),'identité')}<br>${Vv(d.pAdresse,'adresse')}</div>${i.document?`<div><b>DOCUMENT RETROUVÉ</b>${Vv(d.docDesc,'à préciser')}</div>`:''}</div>
  <h4>INFRACTION</h4><p><b>${i.art?esc(i.art):Vv('','à choisir')}</b></p><p class="cit">${Vv('','citation du modèle à intégrer')}</p>
  <h4>CONSTATATIONS</h4><p>Aux jour, heure et adresse mentionnés supra, en service sur notre territoire, nous avons constaté : ${constat}${cpl}</p>
  <h4>ANNEXE(S)</h4><p>${annexes}</p>
  <p style="margin-top:12px">Dont acte, le ${Vv(fr(d.cloture),'date')}.</p>${sign}`;
}
function apercu(){
 const d=S.d,c=completude(d);
 return `<div class="leg"><span><span class="v">saisi</span></span><span><span class="x">manquant</span></span></div>
 <div class="paper">${paper(d,false)}</div>
 ${d.photos&&d.photos.length?`<div class="card" style="margin-top:12px"><div class="lbl">Annexes</div><div style="display:flex;gap:6px;flex-wrap:wrap">${d.photos.map(p=>thumbOk(p.thumb)?`<img src="${esc(p.thumb)}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:6px">`:'').join('')}${zoomOk(d)&&thumbOk(d.zoomPlaque.thumb)?`<img src="${esc(d.zoomPlaque.thumb)}" alt="Zoom de la plaque" title="Zoom de la plaque" style="height:64px;max-width:160px;object-fit:contain;border-radius:6px;background:#eee">`:''}</div></div>`:''}
 ${d.photos&&d.photos.length?`<button class="fill" id="photosnum" style="display:flex;align-items:center;justify-content:center;gap:8px;border-color:var(--blue);color:var(--blue);margin-top:12px">${ic('cam')} Photos renommées au n° du PV${d.numero?' ('+esc(nomFichierPV(d.numero))+'_1…)':''}</button>`:''}
 ${d.mat!=='statio'?`<div class="card" style="margin-top:12px"><div class="lbl">Fiche du constat</div><p style="font-size:12px;color:var(--muted);margin:4px 0 8px">Écrite dans les photos exportées (Propriétés › Détails sur le PC) et dans un fichier « _fiche.txt » joint, pour copier-coller lors de la rédaction.</p><button class="fill" id="copiefiche" style="border-color:var(--blue);color:var(--blue)">Copier la fiche</button><label class="chk" style="display:flex;gap:8px;align-items:flex-start;margin-top:8px;font-size:12.5px"><input type="checkbox" id="metaident" ${CFG.metaIdentite?'checked':''}><span>Inclure l'identité de la personne (nom, naissance, adresse, RN)<br><span style="color:var(--orange);font-size:11.5px">Attention : la photo emporte alors ces données partout où elle est copiée ou envoyée.</span></span></label></div>`:''}
 ${(infD(d)||{}).modele&&d.photos&&d.photos.length?`<label class="chk card" style="display:flex;gap:10px;align-items:flex-start;margin-top:12px"><input type="checkbox" data-k="photosCompactes" ${d.photosCompactes?'checked':''}><span><b>Photos compactes</b><br><span style="font-size:12px;color:var(--muted)">Si le Word dépasse 2 pages (texte long), cochez pour réduire les photos sous la signature (7 cm au lieu de 11 cm). Les photos restent en qualité d'origine.</span></span></label>`:''}
 ${d.mat==='statio'||(infD(d)||{}).modele?(MA_SIG?`<div class="note n-info" style="margin-top:12px">Votre signature est ajoutée automatiquement au Word (le second agent ne signe jamais).</div>`:'<div class="note n-info" style="margin-top:12px">Pour signer le Word, enregistrez d\'abord l\'image de votre signature dans « Mes modèles Word et ma signature » (écran d\'accueil).</div>'):''}
 <div class="row" style="margin-top:12px"><div class="f"><label for="clo">Date de clôture</label><input type="date" id="clo" data-k="cloture" value="${esc(d.cloture)}"></div>
  <div class="f"><label for="numero">N° de constat (corrigeable)</label><input type="text" id="numero" data-k="numero" value="${esc(d.numero)}" placeholder="automatique"></div></div>
 ${d.numero?'':`<div class="note n-info">Le prochain numéro (${esc(formatNumero(d.mat,prochainNum(d.mat),d.date))}) est attribué automatiquement au téléchargement du Word, au renommage des photos ou à l'enregistrement. Vous pouvez aussi le saisir.</div>`}
 ${d.mat==='statio'&&!CFG.codeStatio?'<div class="note n-warn">Code agent stationnement non réglé : voir « Mes numéros de constat » sur l\'écran d\'accueil.</div>':''}
 ${d.mat==='statio'||(infD(d)||{}).modele?(modeleDu(d)?`<div class="note n-info">Le Word reprend votre modèle « ${esc(modeleDu(d).nom)} » tel quel (mise en page, logo, textes) ; seuls les champs, la constatation, la date de clôture et les photos sont remplis. La signature présente dans le modèle est retirée ; la vôtre est ajoutée automatiquement (si votre signature est enregistrée sur cet appareil).</div>`:`<div class="note n-warn">Modèle Word de cette infraction non chargé sur cet appareil : voir « Mes modèles Word » sur l'écran d'accueil.</div>`):''}
 <div class="card"><div class="lbl">${c.manque===0?'Tous les points obligatoires sont remplis':c.manque+' point(s) obligatoire(s) à compléter'}</div><ul class="chkl">${c.items.map(([ok,t,s,etape,info])=>`<li><span class="dot" style="color:${ok?'var(--green)':info?'var(--orange)':'var(--red)'}">${ok?'✓':info?'!':'✕'}</span><div style="flex:1">${esc(t)}${s?`<div style="font-size:11.5px;color:var(--muted)">${esc(s)}</div>`:''}</div>${etape!==null&&etape!==undefined?`<button class="hbtn" style="color:var(--blue);border-color:#C8D7EA;background:#fff;align-self:center" ${etape==='infraction'?'data-goinf="1"':`data-step="${etape}"`}>${ok?'Modifier':info?'Compléter':'Corriger'}</button>`:''}</li>`).join('')}</ul>
 <p style="font-size:12px;color:var(--muted);margin-top:6px">${d.mat==='statio'?'Version de test : relisez le Word avant toute utilisation.':((infD(d)||{}).modele?'Version de test : relisez le Word avant toute utilisation. Un point non rempli reste vide dans le Word.':'RGP / Environnement : Word provisoire simplifié en attendant les modèles.')}</p></div>`;
}

function render(){
 const v=S.view;
 $('#view').innerHTML=bandeauxRappel()+(v==='modeles'?modeles():v==='redac'?redac():v==='matiere'?matiere():v==='cible'?cible():v==='infraction'?infraction():v==='variante'?variante():wizard());
 if(v==='infraction')filtrerInfractions();
 memoBientot();
}

/* ── Lecture de plaque : l'agent encadre la plaque, la lecture se fait sur l'appareil ── */
const imgDe=blob=>new Promise((res,rej)=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>res(im);im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('Photo illisible'))};im.src=u});
async function blobPhoto(p){const b=p&&p.hash&&window.AppSacWord?await AppSacWord.Stock.lire('photos',uid+'|'+p.hash):null;return b||(p&&thumbOk(p.thumb)?dataUrlEnBlob(p.thumb):null)}
async function ouvrirLecture(){
 const d=S.d,p=d.photos[0];const blob=await blobPhoto(p);if(!blob){toast('Photo introuvable sur cet appareil');return}
 const img=await imgDe(blob);let rect=d.zoom&&d.zoom.hash===p.hash?{x:d.zoom.x,y:d.zoom.y,w:d.zoom.w,h:d.zoom.h}:null;
 const ov=document.createElement('div');ov.id='ocrbox';ov.style.cssText='position:fixed;inset:0;background:rgba(10,20,35,.92);z-index:9999;display:flex;flex-direction:column;padding:12px;gap:10px;color:#fff;overflow:auto';
 ov.innerHTML=`<div style="font-weight:600">Tracez un cadre autour de la plaque arrière</div><div style="font-size:12.5px;opacity:.85">Glissez le doigt d'un coin à l'autre de la plaque. Le cadre sert seulement à la lecture : le Word garde les photos d'origine.</div>
  <div id="ocrzone" style="position:relative;touch-action:none;user-select:none;align-self:center;max-width:100%"><img alt="Photo principale" style="display:block;max-width:100%;max-height:60vh"><div id="ocrrect" style="position:absolute;border:3px solid #FFD400;box-shadow:0 0 0 9999px rgba(0,0,0,.35);display:none;pointer-events:none"></div></div>
  <div id="ocrres" style="font-size:14px;min-height:22px"></div>
  <div style="display:flex;gap:8px"><button class="btn bs2" id="ocrno" style="flex:1">Fermer</button><button class="btn bp" id="ocrgo" style="flex:1">Lire la plaque</button></div>`;
 document.body.appendChild(ov);
 const zone=ov.querySelector('#ocrzone'),im=zone.querySelector('img'),rc=ov.querySelector('#ocrrect'),res=ov.querySelector('#ocrres');
 im.src=img.src;
 const dessine=()=>{if(!rect){rc.style.display='none';return}rc.style.display='block';rc.style.left=rect.x*100+'%';rc.style.top=rect.y*100+'%';rc.style.width=rect.w*100+'%';rc.style.height=rect.h*100+'%'};
 im.onload=dessine;dessine();
 let o=null;const pos=e=>{const b=im.getBoundingClientRect();return {x:Math.min(1,Math.max(0,(e.clientX-b.left)/b.width)),y:Math.min(1,Math.max(0,(e.clientY-b.top)/b.height))}};
 const bouge=e=>{if(!o)return;e.preventDefault();const q=pos(e);rect={x:Math.min(o.x,q.x),y:Math.min(o.y,q.y),w:Math.abs(q.x-o.x),h:Math.abs(q.y-o.y)};dessine()};
 const lache=e=>{if(!o)return;bouge(e);o=null};
 zone.addEventListener('pointerdown',e=>{e.preventDefault();o=pos(e);rect={x:o.x,y:o.y,w:0,h:0};dessine()});
 window.addEventListener('pointermove',bouge);window.addEventListener('pointerup',lache);window.addEventListener('pointercancel',lache);
 const fermer=()=>{window.removeEventListener('pointermove',bouge);window.removeEventListener('pointerup',lache);window.removeEventListener('pointercancel',lache);URL.revokeObjectURL(img.src);ov.remove();render()};
 ov.querySelector('#ocrno').onclick=fermer;
 ov.querySelector('#ocrgo').onclick=async()=>{
  if(!rect||rect.w<0.01||rect.h<0.005){res.textContent='Tracez d\'abord un cadre autour de la plaque.';return}
  d.zoom=Object.assign({hash:p.hash},rect);
  res.textContent='Lecture en cours… (la première fois, le module de lecture se télécharge)';
  try{const r=await AppSacPlaque.lire(img,rect);
   journal('plaque_lue',d,{resultat:r.plaque?'proposee':r.partiel?'partielle':'non_lue'});
   if(r.plaque){res.innerHTML=`Plaque lue : <b style="font-size:18px;letter-spacing:1px">${esc(r.plaque)}</b> <span style="opacity:.8">(à vérifier)</span> <button class="btn bg" id="ocrok" style="margin-left:8px">Utiliser</button>`;
    ov.querySelector('#ocrok').onclick=()=>{d.plaque=r.plaque.replace(/-/g,'');d.plaqueLue=r.plaque;journal('plaque_utilisee',d);toast('Plaque reprise : vérifiez-la');fermer()};}
   else if(r.partiel){res.innerHTML=`Lecture partielle : <b>…${esc(r.partiel)}</b>. Le début n'a pas été lu : saisissez la plaque complète à la main.`}
   else{res.textContent='Plaque non reconnue. Resserrez le cadre ou saisissez-la à la main.'}
  }catch(err){res.textContent='Lecture impossible : '+(err&&err.message||err)}
 };
}

/* ── Zoom de la plaque (Martin, 12/12, facultatif) : l'agent encadre la plaque sur une photo ; le Word reçoit ce
 * recadrage, tiré de la photo d'origine en pleine résolution, à côté de la photo principale. La photo d'origine
 * reste entière dans le Word : le zoom s'ajoute, il ne la remplace pas. ── */
const zoomOk=d=>!!(d&&d.zoomPlaque&&d.zoomPlaque.w>0&&(d.photos||[]).some(p=>p.hash===d.zoomPlaque.hash));
function recadrer(img,r,maxW){
 const W=img.naturalWidth,H=img.naturalHeight,sx=Math.round(r.x*W),sy=Math.round(r.y*H),sw=Math.max(1,Math.round(r.w*W)),sh=Math.max(1,Math.round(r.h*H));
 const k=maxW?Math.min(1,maxW/sw):1,c=document.createElement('canvas');c.width=Math.max(1,Math.round(sw*k));c.height=Math.max(1,Math.round(sh*k));
 c.getContext('2d').drawImage(img,sx,sy,sw,sh,0,0,c.width,c.height);return c;
}
async function zoomPourWord(d){
 if(!zoomOk(d))return null;const p=d.photos.find(x=>x.hash===d.zoomPlaque.hash);const blob=await blobPhoto(p);if(!blob)return null;
 const img=await imgDe(blob);const c=recadrer(img,d.zoomPlaque);URL.revokeObjectURL(img.src);
 const b=await new Promise(res=>c.toBlob(res,'image/jpeg',0.95));if(!b)return null;
 // dpiMin : un petit recadrage n'est pas étiré au point de devenir flou
 return {data:new Uint8Array(await b.arrayBuffer()),w:c.width,h:c.height,type:'image/jpeg',dpiMin:96};
}
async function ouvrirZoom(k){
 const d=S.d,p=d.photos[k];const blob=await blobPhoto(p);if(!blob){toast('Photo introuvable sur cet appareil');return}
 const img=await imgDe(blob);let rect=d.zoomPlaque&&d.zoomPlaque.hash===p.hash?{x:d.zoomPlaque.x,y:d.zoomPlaque.y,w:d.zoomPlaque.w,h:d.zoomPlaque.h}:null;
 const ov=document.createElement('div');ov.id='zoombox';ov.style.cssText='position:fixed;inset:0;background:#0F1A2A;z-index:9999;display:flex;flex-direction:column;padding:12px;gap:10px;color:#fff;overflow:auto';
 ov.innerHTML=`<div style="font-weight:600">Encadrez la plaque</div><div style="font-size:12.5px;opacity:.85">Glissez le doigt d'un coin à l'autre de la plaque, en serrant au plus près. Ce zoom sera ajouté à côté de la photo principale dans le Word ; la photo d'origine reste entière.</div>
  <div id="zoomzone" style="position:relative;touch-action:none;user-select:none;align-self:center;max-width:100%"><img alt="Photo" style="display:block;max-width:100%;max-height:60vh"><div id="zoomrect" style="position:absolute;border:3px solid #FFD400;box-shadow:0 0 0 9999px rgba(0,0,0,.35);display:none;pointer-events:none"></div></div>
  <div id="zoomapercu" style="min-height:22px;text-align:center"></div>
  <div style="display:flex;gap:8px"><button class="btn bs2" id="zoomno" style="flex:1">Annuler</button><button class="btn bp" id="zoomok" style="flex:1">Garder ce zoom</button></div>`;
 document.body.appendChild(ov);
 const zone=ov.querySelector('#zoomzone'),im=zone.querySelector('img'),rc=ov.querySelector('#zoomrect'),ap=ov.querySelector('#zoomapercu');
 im.src=img.src;
 const apercu=()=>{ap.innerHTML='';if(!rect||rect.w<0.01||rect.h<0.005)return;const c=recadrer(img,rect,600);c.style.cssText='max-width:100%;max-height:90px;background:#fff;border-radius:4px';ap.appendChild(c)};
 const dessine=()=>{if(!rect){rc.style.display='none';return}rc.style.display='block';rc.style.left=rect.x*100+'%';rc.style.top=rect.y*100+'%';rc.style.width=rect.w*100+'%';rc.style.height=rect.h*100+'%'};
 im.onload=()=>{dessine();apercu()};dessine();
 let o=null;const pos=e=>{const b=im.getBoundingClientRect();return {x:Math.min(1,Math.max(0,(e.clientX-b.left)/b.width)),y:Math.min(1,Math.max(0,(e.clientY-b.top)/b.height))}};
 const bouge=e=>{if(!o)return;e.preventDefault();const q=pos(e);rect={x:Math.min(o.x,q.x),y:Math.min(o.y,q.y),w:Math.abs(q.x-o.x),h:Math.abs(q.y-o.y)};dessine()};
 const lache=e=>{if(!o)return;bouge(e);o=null;apercu()};
 zone.addEventListener('pointerdown',e=>{e.preventDefault();o=pos(e);rect={x:o.x,y:o.y,w:0,h:0};dessine()});
 window.addEventListener('pointermove',bouge);window.addEventListener('pointerup',lache);window.addEventListener('pointercancel',lache);
 const fermer=()=>{window.removeEventListener('pointermove',bouge);window.removeEventListener('pointerup',lache);window.removeEventListener('pointercancel',lache);URL.revokeObjectURL(img.src);ov.remove();render()};
 ov.querySelector('#zoomno').onclick=fermer;
 ov.querySelector('#zoomok').onclick=()=>{
  if(!rect||rect.w<0.01||rect.h<0.005){ap.textContent='Tracez d\'abord un cadre autour de la plaque.';return}
  d.zoomPlaque=Object.assign({hash:p.hash},rect,{thumb:recadrer(img,rect,400).toDataURL('image/jpeg',0.85)});
  toast('Zoom de la plaque ajouté au Word');fermer();
 };
}

/* ── Exports (générés sur l'appareil) ── */
/* Photos d'origine renommées au numéro du PV (demande de Martin, 12/12) : 7239_1.jpg, MN-27-26_2.jpg…
   « / » est interdit dans un nom de fichier : remplacé par « - ». Une photo seule : fichier direct ; plusieurs : un .zip. */
const nomFichierPV=n=>String(n||'').trim().replace(/[\/\\]+/g,'-').replace(/[^\w.-]+/g,'-').replace(/^-+|-+$/g,'');
const extDe=t=>({'image/png':'png','image/webp':'webp','image/heic':'heic','image/heif':'heif','image/gif':'gif'})[t]||'jpg';
/* Fiche du constat dans les photos (Martin, 14/12) : les infos utiles à la rédaction sont écrites dans les
 * métadonnées XMP des photos exportées (titre, description, mots-clés, visibles dans Propriétés › Détails sous Windows)
 * et dans une fiche texte à copier-coller. Ajout sans perte : les pixels de la photo ne changent pas (segment APP1).
 * L'identité de la personne n'y est écrite que si l'agent coche la case (la photo peut circuler hors de l'appli). */
/* Phrase proposée à l'agent (bouton, jamais automatique) : il la relit et l'adapte dans la constatation. */
const MOTS_NB=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix'];
const nbMot=n=>n>=0&&n<=10?MOTS_NB[n]:String(n);
const nbPos=v=>{const n=parseInt(v,10);return n>0?n:0};
const ORD_DOC=['premier','deuxième','troisième','quatrième','cinquième','sixième','septième','huitième','neuvième','dixième'];
const contDoc=(x,d)=>estCarton(d)?(x.cont==='sac'?'sac':'carton'):(estBav(d)||estPmc(d))?(x.cont==='carton'?'carton':'sac'):'sac'; // contenant où le document a été trouvé
const docsDe=d=>Array.isArray(d.docs)&&d.docs.length?d.docs:[{type:'',sac:'',pos:'',endroit:''}];
/* Sac C : adapte le début de la constatation du modèle aux relevés de l'agent (nombre de sacs conformes / non conformes,
 * encombrants, nombre de documents et où chacun a été trouvé). Formulations proposées par Claude, validées par Piet le 28/12/2026,
 * à valider par la hiérarchie (docs/REFERENTIEL_JURIDIQUE.md). Le reste du modèle n'est pas touché. */
function adapterSacC(base,d){
 const kd=kindDeTexte(base||''),sacM=kd==='sac'?SAC_C_RE.exec(base||''):null,carM=kd==='carton'?CARTON_RE.exec(base||''):null,pmcM=kd==='pmc'?PMC_RE.exec(base||''):null,RE_B=({bav:BAV_RE,cim:CIM_RE,pub:PUB_RE,snc:SNC_RE,env:ENV_RE})[kd],bavM=RE_B?RE_B.exec(base||''):null;const cim=kd==='cim'||kd==='env',pub=kd==='pub',snc=kd==='snc';if(!sacM&&!carM&&!bavM&&!pmcM)return null;
 const car=!!carM,nNC=nbPos(d.nbSacNC),nP=nbPos(d.nbPMC),pmcT=nP>0?`${nbMot(nP)} sac${nP>1?'s':''} PMC`:'',docs=docsDe(d),n=docs.length,mot=sacM?sacM[1]:'règlementaire';
 let out=base;
 const bavPh=[];
 if(bavM){
  const de=x=>/^(un|une)\s/i.test(x)?'d’'+x:'de '+x,nS=nbPos(d.nbSacC),nK=nbPos(d.nbCarton),it=[];
  if(nS>0)it.push(cim?`${nbMot(nS)} sac${nS>1?'s':''} conforme${nS>1?'s':''}`:`${nbMot(nS)} sac${nS>1?'s':''} règlementaire${nS>1?'s':''} « Ville de Tournai »`);
  if(nNC>0)it.push(cim?`${nbMot(nNC)} sac${nNC>1?'s':''} non conforme${nNC>1?'s':''}`:`${nbMot(nNC)} sac${nNC>1?'s':''} non règlementaire${nNC>1?'s':''}`);
  if(nK>0)it.push(`${nbMot(nK)} carton${nK>1?'s':''}`);
  if(nP>0)it.push(pmcT);
  if(it.length){const L=it.map(de);const liste=L.length>1?L.slice(0,-1).join(', ')+' et '+L[L.length-1]:L[0];out=out.replace(RE_B,kd==='env'?(x,a)=>a+' composé '+liste:(x,a,o,b)=>a+liste+b)}
 }else if(pmcM){
  const nPm=nbPos(d.nbPMC)||1,nS=nbPos(d.nbSacC),nK=nbPos(d.nbCarton),ex=[];
  if(nPm>1)out=out.replace(PMC_RE,(x,a)=>`${a}de ${nbMot(nPm)} sacs poubelles à destination de PMC non règlementaires`);
  if(nS>0)ex.push(`${nbMot(nS)} sac${nS>1?'s':''} règlementaire${nS>1?'s':''} « Ville de Tournai »`);if(nNC>0)ex.push(`${nbMot(nNC)} sac${nNC>1?'s':''} non règlementaire${nNC>1?'s':''}`);if(nK>0)ex.push(`${nbMot(nK)} carton${nK>1?'s':''}`);
  if(ex.length)var extra=`Le dépôt comprenait également ${ex.length>1?ex.slice(0,-1).join(', ')+' et '+ex[ex.length-1]:ex[0]}.`;
 }else if(car){
  const nK=nbPos(d.nbCarton)||1,nS=nbPos(d.nbSacC),pl=nK>1;
  if(pl)out=out.replace(CARTON_RE,(x,nr)=>`le dépôt de ${nbMot(nK)} cartons${nr?' non '+(/règle/i.test(nr)?'règlementaires':'réglementaires'):''}`);
  const ex=[];if(nS>0)ex.push(`${nbMot(nS)} sac${nS>1?'s':''} ${mot}${nS>1?'s':''} « Ville de Tournai »`);if(nNC>0)ex.push(`${nbMot(nNC)} sac${nNC>1?'s':''} non ${mot}${nNC>1?'s':''}`);if(nP>0)ex.push(pmcT);
  if(ex.length)var extra=`Le dépôt comprenait également ${ex.join(' et ')}.`;
 }else if(!bavM){
  const nC=nbPos(d.nbSacC)||1;
  if(nC>1)out=out.replace(SAC_C_RE,`le dépôt de ${nbMot(nC)} sacs ${mot}s « Ville de Tournai »`);
 }
 const ph=[];
 if(car||pmcM){if(extra)ph.push(extra)}
 else if(bavM){}
 else{const aj=[];if(nNC>0)aj.push(`${nbMot(nNC)} sac${nNC>1?'s':''} non ${mot}${nNC>1?'s':''}`);if(nP>0)aj.push(pmcT);if(aj.length)ph.push(`Le dépôt comprenait également ${aj.join(' et ')}.`)}
 if(d.encombrants)ph.push(`Des encombrants${(d.encType||'').trim()?` (${d.encType.trim().replace(/\.$/,'')})`:''} se trouvaient également à proximité du dépôt.`);
 const dm=DOC_SAC_RE.exec(out)||[],dq=(dm[1]||'').trim(),q=dq?' '+dq:'',lieu=(dm[2]||'dans le').replace(/\s+/g,' ');
 ph.push(n===1?`Un document personnel${q} a été retrouvé ${lieu} dépôt.`:`${nbMot(n).replace(/^./,c=>c.toUpperCase())} documents personnels${q} ont été retrouvés ${lieu} dépôt.`);
 docs.forEach((x,k)=>{
  const sujet=n===1?'Le document':`Le ${n===2&&k===1?'second':ORD_DOC[k]||('n° '+(k+1))} document`.replace('Le n° ','Le document n° ').replace(/ document$/,m=>/n° \d+ document$/.test(m)?'':m);
  const ty=(x.type||'').trim();
  ph.push(`${sujet}${ty?` (${ty})`:''} a été trouvé dans le ${contDoc(x,d)} ${(x.pos||'').trim()||'…'} et ce, ${(x.endroit||'').trim()||'…'}.`);
 });
 const apres=ph.join(' ');
 if(DOC_SAC_RE.test(out))return out.replace(DOC_SAC_RE,()=>apres);
 const i=out.search(bavM?RE_B:pmcM?PMC_RE:car?CARTON_RE:SAC_C_RE),fin=out.indexOf('.',i);
 return fin<0?(out.trim()+' '+apres):out.slice(0,fin+1)+' '+apres+out.slice(fin+1);
}
/* BAV caméra : « une personne déposait un sac » devient « trois sacs », « un matelas » ou « trois sacs ainsi que un matelas » selon les relevés. */
function adapterCam(base,d){
 const m=CAM_RE.exec(base||'');if(!m)return null;
 const n=nbPos(d.nbSacCam),enc=(d.encCam||'').trim().replace(/\.$/,'');
 const p=[];if(n>0)p.push(n===1?'un sac':`${nbMot(n)} sacs`);if(enc)p.push(enc);
 if(!p.length)return base;
 return base.replace(CAM_RE,(x,o)=>x.replace(o,()=>p.join(' ainsi que ').replace(/ ainsi que (une?)\b/i,' ainsi qu\'$1')));
}
const adapterDepot0=(base,d)=>estCam(d)?adapterCam(base,d):adapterSacC(base,d);
/* « …sur le terrain occupé par monsieur Intel. » (modèles chardons, terrains) : le nom de l'ancien dossier est remplacé par la civilité et le nom de la personne
 * identifiée (étape Personne) ; entreprise : la dénomination. « … » tant que le nom n'est pas saisi (Piet, 28/12). */
const RE_OCCUPE=/((?:occupé\s+par|terrain\s+de)\s+)(monsieur|madame|mademoiselle|la\s+société|l[’']entreprise)(\s+)([^.,]+?)(?=\s*[.,])/i;
const RE_MX=/\b(?:monsieur|madame)\s+X\b/gi; // « monsieur X » resté tel quel dans un modèle
const RE_DEPUIS=/(depuis\s+le\s+)X\b/i; // « …le locataire actuel des lieux et ce, depuis le X » : date d'inscription à l'adresse (code 020 du RN)
function adapterOccupe(t,d){
 if(!RE_OCCUPE.test(t||'')&&!RE_MX.test(t||'')&&!RE_DEPUIS.test(t||''))return t;
 RE_MX.lastIndex=0;
 const civ=d.pCiv==='Madame'?'madame':d.pCiv==='Monsieur'?'monsieur':'monsieur/madame',nm=estEntreprise(d)?(nomEntreprise(d)||String(d.pNom||'').trim()||'…'):(String(d.pNom||'').trim()||'…');
 t=t.replace(RE_MX,m=>{if(estEntreprise(d))return nm;const c=/^M/.test(m)?civ.charAt(0).toUpperCase()+civ.slice(1):civ;return `${c} ${nm}`}).replace(RE_DEPUIS,(x,a)=>a+(d.pDepuis?dateLongue(new Date(+d.pDepuis.slice(0,4),+d.pDepuis.slice(5,7)-1,+d.pDepuis.slice(8,10))):'…'));
 return t.replace(RE_OCCUPE,(x,a,lead,sp,nom)=>{
  if(estEntreprise(d))return a+lead+sp+(nomEntreprise(d)||String(d.pNom||'').trim()||'…');
  const civ=d.pCiv==='Madame'?'madame':d.pCiv==='Monsieur'?'monsieur':'monsieur/madame';
  return a+civ+sp+(String(d.pNom||'').trim()||'…');
 });
}
const adapteConstat=d=>estSacC(d)||estCam(d)||RE_OCCUPE.test(d.constatBase||'')||/\b(?:monsieur|madame)\s+X\b/i.test(d.constatBase||'')||RE_DEPUIS.test(d.constatBase||'');
function adapterDepot(base,d){const t=(estSacC(d)||estCam(d))?adapterDepot0(base,d):base;return t==null?null:adapterOccupe(t,d)}
/* Met le texte à jour tant que l'agent ne l'a pas modifié à la main ; sinon il garde la main (bouton « Réappliquer »). */
/* Anciens brouillons : la rubrique « Mesures prises » du modèle (titre + texte) avait été lue comme faisant partie des constatations. Elle reste dans son cadre du Word : retirée du texte des constatations. */
const RE_MES_DOUBLON=/\r?\n[ \t]*Mesures\s+prises[ \t]*(?:\r?\n[\s\S]*)?$/i;
const coupeMesures=t=>RE_MES_DOUBLON.test(t||'')?String(t).replace(RE_MES_DOUBLON,'').trimEnd():t;
function majConstatSacC(d){
 if(d.mat==='env'||estMegot(d)||RE_MES_DOUBLON.test(d.constatModele||'')){['constatModele','constatBase','constatAuto'].forEach(k=>{if(d[k])d[k]=coupeMesures(d[k])})}
 if(!d.constatBase)d.constatBase=d.constatModele||'';
 if(!adapteConstat(d))return;
 const nv=adapterDepot(d.constatBase,d);if(nv==null)return;
 const cur=d.constatModele||'';
 if(!cur.trim()||cur===d.constatBase||cur===d.constatAuto){if(cur!==nv){d.constatModele=nv;d.texteRelu=false}d.constatAuto=nv;d.constatMain=false}
 else d.constatMain=true;
}
function texteDepot(d){
 const t=[];if(d.depNature)t.push(`Le dépôt se compose de ${d.depNature.trim().replace(/\.$/,'')}.`);
 if(estSacC(d))return t.join(' ');
 if(!d.sansDocument&&d.docType){t.push(`Un document personnel (${d.docType.trim()}) a été trouvé`+(d.docSac?` dans ${d.docSac.trim()}`:'')+(d.docPosSac?`, situé ${d.docPosSac.trim()}`:'')+(d.docEndroit?`, ${d.docEndroit.trim()}`:'')+'.')}
 return t.join(' ');
}
function texteMegot(d){
 const t=[];
 if(d.megLieu==='avaloir')t.push('Le mégot a été jeté dans un avaloir.');else if(d.megLieu==='voie')t.push('Le mégot a été jeté sur la voie publique.');
 if(d.megRamasse==='oui')t.push('Le contrevenant a ramassé son mégot.');else if(d.megRamasse==='non')t.push('Le contrevenant n\'a pas ramassé son mégot.');
 if(d.megCendrier==='oui')t.push('Un cendrier portatif lui a été remis.');else if(d.megCendrier==='non')t.push('Aucun cendrier portatif ne lui a été remis.');
 if(d.megAttitude)t.push(`Attitude du contrevenant : ${d.megAttitude.trim().replace(/\.$/,'')}.`);
 if(d.megDiscussion)t.push(`Faits marquants de la discussion : ${d.megDiscussion.trim().replace(/\.$/,'')}.`);
 return t.join(' ');
}
const texteReleves=d=>estDepot(d)?texteDepot(d):estMegot(d)?texteMegot(d):'';
function ficheConstat(d){
 const i=infD(d)||{},m=MAT[d.mat]||{},two=!!d.agent2,l=[];
 const a=(k,v)=>{v=String(v==null?'':v).trim();if(v)l.push([k,v])};
 a('N° du constat',d.numero);a('Matière',m.nom);a('Infraction',[i.titre,i.sous].filter(Boolean).join(' – '));a('Article',i.art);
 a('Date',fr(d.date));a('Heure',d.heure);a('Lieu',[[d.rue,d.num].filter(Boolean).join(', '),d.ville?villePV(d.ville):''].filter(Boolean).join(' à '));
 a('Immatriculation',d.plaque?plaqueD(d):'');a('Marque',d.marque);
 if(estCam(d)){a('Sacs déposés',nbPos(d.nbSacCam)||'');a('Encombrants',d.encCam);a('Plaque du véhicule',d.plaque&&plaqueD(d))}
 if(estDepot(d)){const r=(d.photos||[]).map((p,k)=>[rolePh(d,p,k),k+1]);const n=x=>r.filter(y=>y[0]===x).map(y=>y[1]).join(', ');
  a('Photo vue générale',n('generale')&&'photo '+n('generale'));a('Photo document personnel',n('document')&&'photo '+n('document'));
  a('Nature et composition du dépôt',d.depNature);
  if(estSacC(d)){if(estBav(d)){a('Sacs conformes',nbPos(d.nbSacC)||'');a('Cartons',nbPos(d.nbCarton)||'')}else if(estPmc(d)){a('Sacs PMC non règlementaires',nbPos(d.nbPMC)||1);a('Sacs conformes',nbPos(d.nbSacC)||'');a('Cartons',nbPos(d.nbCarton)||'')}else if(estCarton(d)){a('Cartons',nbPos(d.nbCarton)||1);a('Sacs conformes',nbPos(d.nbSacC)||'')}else a('Sacs conformes',nbPos(d.nbSacC)||1);a('Sacs non conformes',nbPos(d.nbSacNC)||'');if(!estPmc(d))a('Sacs PMC',nbPos(d.nbPMC)||'');if(d.encombrants)a('Encombrants','oui, à côté du dépôt'+((d.encType||'').trim()?' : '+d.encType.trim():''));
   docsDe(d).forEach((x,k)=>{a('Document'+(docsDe(d).length>1?' n° '+(k+1):''),[x.type,x.pos&&contDoc(x,d)+' '+x.pos,x.endroit,x.sac&&'(repère : '+x.sac+')'].filter(Boolean).join(', '))})}
  else if(d.sansDocument)a('Document personnel','aucun document trouvé');else{a('Type de document',d.docType);a('Trouvé dans',d.docSac);a('Position du sac dans le dépôt',d.docPosSac);a('Endroit exact du document',d.docEndroit);}
 }
 if(estMegot(d)){const on=v=>v==='oui'?'oui':v==='non'?'non':'';
  a('Mégot jeté',(MEG_LIEUX.find(x=>x[0]===d.megLieu)||[])[1]);a('Mégot ramassé',on(d.megRamasse));a('Cendrier portatif remis',on(d.megCendrier));
  a('Attitude',d.megAttitude);a('Faits marquants de la discussion',d.megDiscussion);
 }
 a('Agent(s)',nomPV()+(two?' et '+agent2PV(d)+' (absent à la clôture)':''));
 if(CFG.metaIdentite&&d.mat!=='statio'){
  a('Personne',[d.pCiv,d.pNom,d.pPrenom].filter(Boolean).join(' '));a('Née le',fr(d.pNaiss));
  a('Adresse',[adresseP(d),d.pVille].filter(Boolean).join(' à '));a('Registre national',d.pRN);
 }
 a('Constatations',constatTexte(d));a('Renseignements',d.rensModele);
 a('Photos',`${(d.photos||[]).length} photo(s)`);
 return l;
}
const texteFiche=l=>l.map(([k,v])=>`${k} : ${v}`).join('\r\n');
const xmlEsc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
function paquetXmp(d,l,k){
 const alt=v=>`<rdf:Alt><rdf:li xml:lang="x-default">${xmlEsc(v)}</rdf:li></rdf:Alt>`;
 const titre=[d.numero,(infD(d)||{}).titre].filter(Boolean).join(' – ')+` – photo ${k}`;
 const mots=[d.numero,(MAT[d.mat]||{}).nom,(infD(d)||{}).titre,d.plaque?plaqueD(d):''].filter(Boolean);
 const champs=l.map(([c,v])=>`<appsac:Champ rdf:parseType="Resource"><appsac:Nom>${xmlEsc(c)}</appsac:Nom><appsac:Valeur>${xmlEsc(v)}</appsac:Valeur></appsac:Champ>`).join('');
 return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:exif="http://ns.adobe.com/exif/1.0/" xmlns:appsac="urn:appsac:constat:1/">`
  +`<dc:title>${alt(titre)}</dc:title><dc:description>${alt(texteFiche(l))}</dc:description><exif:UserComment>${alt(texteFiche(l))}</exif:UserComment>`
  +`<dc:subject><rdf:Bag>${mots.map(m=>`<rdf:li>${xmlEsc(m)}</rdf:li>`).join('')}</rdf:Bag></dc:subject><appsac:Fiche><rdf:Seq>${champs.replace(/<appsac:Champ /g,'<rdf:li ').replace(/<\/appsac:Champ>/g,'</rdf:li>')}</rdf:Seq></appsac:Fiche>`
  +`</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
}
/* JPEG + XMP : un éventuel XMP existant est remplacé, l'EXIF d'origine (date de prise de vue…) est gardé. */
async function avecXmp(blob,xmp){
 const b=new Uint8Array(await blob.arrayBuffer());if(b[0]!==0xFF||b[1]!==0xD8)return null;
 const ns=new TextEncoder().encode('http://ns.adobe.com/xap/1.0/\0'),px=new TextEncoder().encode(xmp);
 if(ns.length+px.length+2>65535)return null;
 const estXmp=o=>{for(let j=0;j<ns.length;j++)if(b[o+4+j]!==ns[j])return false;return true};
 const parts=[b.subarray(0,2)];let o=2,ins=2,pose=false;
 while(o+4<=b.length&&b[o]===0xFF){const mk=b[o+1];if(mk===0xDA||mk===0xD9)break;const len=(b[o+2]<<8)|b[o+3];
  if(mk===0xE1&&estXmp(o)){o+=2+len;continue} // ancien XMP retiré
  if(mk===0xE0||mk===0xE1){parts.push(b.subarray(o,o+2+len));o+=2+len;continue}
  break}
 const L=2+ns.length+px.length,seg=new Uint8Array(4+ns.length+px.length);seg.set([0xFF,0xE1,L>>8,L&255]);seg.set(ns,4);seg.set(px,4+ns.length);
 parts.push(seg,b.subarray(o));
 return new Blob(parts,{type:'image/jpeg'});
}
async function exportPhotos(d){
 attribuerNumero(d);const base=nomFichierPV(d.numero);if(!base){toast('Numéro du PV introuvable : saisissez-le dans le champ');return}
 const fichiers=[],basses=[],sansMeta=[],fiche=ficheConstat(d);
 for(const [k,p] of (d.photos||[]).entries()){
  const b=p.hash&&window.AppSacWord&&await AppSacWord.Stock.lire('photos',uid+'|'+p.hash);
  const src=b||(thumbOk(p.thumb)?dataUrlEnBlob(p.thumb):null);if(!b)basses.push(k+1);
  if(src){const x=d.mat!=='statio'?await avecXmp(src,paquetXmp(d,fiche,k+1)).catch(()=>null):null;if(d.mat!=='statio'&&!x)sansMeta.push(k+1);
   fichiers.push({nom:`${base}_${k+1}.${extDe(src.type)}`,blob:x||src});}
 }
 // RGP / Env. : fiche texte jointe, pour copier-coller sur le PC
 if(d.mat!=='statio'&&fichiers.length)fichiers.push({nom:`${base}_fiche.txt`,blob:new Blob(['\uFEFF'+texteFiche(fiche)+'\r\n'],{type:'text/plain'})});
 if(!fichiers.length){toast('Aucune photo à exporter');return}
 if(fichiers.length===1)await sauver([{blob:fichiers[0].blob,nom:fichiers[0].nom,dossier:'appsac-photos'}]);
 else{if(!window.JSZip){toast('Module zip non chargé');return}
  const z=new JSZip();for(const f of fichiers)z.file(f.nom,f.blob,{createFolders:false});
  await sauver([{blob:await z.generateAsync({type:'blob',compression:'STORE'}),nom:`${base}_photos.zip`,dossier:'appsac-photos'}])}
 if(basses.length)alert(`Photo(s) ${basses.join(', ')} en basse qualité (introuvable(s) en qualité d'origine sur cet appareil).`);
 if(sansMeta.length)alert(`Photo(s) ${sansMeta.join(', ')} : format autre que JPEG, la fiche n'a pas pu y être écrite (elle reste dans le fichier ${base}_fiche.txt).`);
 toast(`${fichiers.length} fichier(s) : ${fichiers.map(f=>f.nom).join(', ')}`);
}
async function copierTexte(t){
 try{await navigator.clipboard.writeText(t);toast('Fiche copiée : collez-la où vous voulez')}
 catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(a);a.select();
  let ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();toast(ok?'Fiche copiée':'Copie impossible sur cet appareil')}
}
function telecharger(blob,nom){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nom;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
/* grp absent : un constat, avec ses questions et son enregistrement.
 * grp présent (téléchargement groupé) : aucune question posée ici (le lot les a posées une fois), le fichier est renvoyé
 * dans { r, nomW, num } au lieu d'être enregistré ; en cas d'impossibilité : { err }. */
async function exportWord(d,grp){
 const stop=m=>{if(grp)return {err:m};toast(m)};
 const im=infD(d)||{};
 if(d.mat!=='statio'&&!im.modele)return grp?stop('pas de modèle Word chargé pour ce constat'):exportWordProvisoire(d);
 const m=modeleDu(d);
 if(im.modele&&!d.texteRelu)return stop('Cochez d\'abord « J\'ai relu et adapté ces textes » (étape Constatations)');
 if(!m)return stop('modèle Word de cette infraction non chargé (Mes modèles Word)');
 const c=completude(d);if(c.manque>0&&!grp&&!confirm(`${c.manque} point(s) obligatoire(s) manquant(s). Produire quand même le Word ?`))return;
 if(!window.AppSacWord||!window.JSZip)return stop('Module Word non chargé');
 try{
  if(!grp)toast('Préparation du Word…');
  const rec=await AppSacWord.Stock.lire('modeles',m.cle);
  const two=!!d.agent2,[y,mo,j]=(d.date||'').split('-'),[hh,mm]=(d.heure||'').split(':');
  if(attribuerNumero(d)){const kd0=drafts.findIndex(x=>x.id===d.id);if(kd0>=0&&drafts[kd0]!==d)Object.assign(drafts[kd0],{numero:d.numero,numAuto:d.numAuto,numAutoStr:d.numAutoStr});saveDrafts();if(S.d&&S.d.id===d.id&&S.d!==d)Object.assign(S.d,{numero:d.numero,numAuto:d.numAuto,numAutoStr:d.numAutoStr});if(S.d===d){memoEnCours();if(!grp)render()}} // numéro automatique (affiché aussitôt dans le champ)
  const num=String(d.numero||''),code=CFG.codeStatio||'';
  const numSeul=code&&num.startsWith(code)?num.slice(code.length):num;
  const nom=nomPV(),a2=agent2PV(d),abs=two?'absent à la clôture':''; // règle du service (Martin, 11/12) : le second agent ne signe jamais
  const pl=two?'agents constatateurs communaux légalement désignés':'agent constatateur communal légalement désigné';
  const val=im.modele?valModele(d):{Initial:code,Numéro:numSeul,Nom:nom,Nom_2e_constatateur:two?'et '+a2:'',Pluriel_phrase_1:pl,Abs:abs,
   Jour:j||'',Mois:mo||'',Année:y||'',Heures:hh||'',Minutes:mm||'',Plaque:plaqueD(d),Voiture__Marque:d.marque||'',
   Ville_Village:villePV(d.ville),Rue_:d.rue||'',à_prox__opposé_au_:d.num?(d.qual||''):'',N_Maison_:d.num||'',
   // anciens modèles (ex. « -3m de passage ») : phrase complète dans un seul champ
   Paragraphe_1_:two?`${nom} et ${a2}, ${pl}`:`${nom}, ${pl}`,
   Cloture_PV:`${nom}, Agent constatateur communal${two?' et '+a2+(abs?' '+abs:''):''}.`,
   // modèles de l'agent sans les champs du second constatateur / de la phrase « agent constatateur… » : rétablis par le moteur Word (Piet, 23/12)
   __agent2:two?a2:'',__phraseAgents:'agent constatateur communal légalement désigné',
   __dateCloture:fr(d.cloture)};
  const ordre=(d.photos||[]).map((p,k)=>[p,k]);if(d.mat!=='statio'){const rg={generale:0,document:1};ordre.sort((a,b)=>((rg[rolePh(d,a[0],a[1])]??2)-(rg[rolePh(d,b[0],b[1])]??2))||a[1]-b[1])} // vue générale en grand, puis le document
  const photos=[],basses=[];for(const [p,k] of ordre){const b=p.hash&&await AppSacWord.Stock.lire('photos',uid+'|'+p.hash);if(!b)basses.push(k+1);const src=b||(thumbOk(p.thumb)?dataUrlEnBlob(p.thumb):null);if(src){const dim=await dimensions(src);photos.push({data:new Uint8Array(await src.arrayBuffer()),w:dim.w,h:dim.h,type:src.type||'image/jpeg'});}}
  // photos d'origine entières ; le zoom de plaque (facultatif, Martin 12/12) s'ajoute à côté de la photo principale
  const zoom=await zoomPourWord(d);
  // signature : toujours un choix explicite pour CE constat (case à l'aperçu, ou question ici)
  if(!d.signer&&MA_SIG){d.signer=true;const k=drafts.findIndex(x=>x.id===d.id);if(k>=0){drafts[k].signer=true;saveDrafts()}}
  if(!d.signer&&!MA_SIG&&!CFG.sigInfo&&!grp){CFG.sigInfo=true;saveCfg();alert('Pour signer vos PV : enregistrez l\'image de votre signature dans « Mes modèles Word et ma signature » (écran d\'accueil). Ce Word sera produit sans signature.')}
  let sig=null;if(d.signer){const sr=await AppSacWord.Stock.lire('photos',uid+'|signature');if(sr)sig={data:new Uint8Array(sr.data),w:sr.w,h:sr.h,type:sr.type};else return stop('Signature non enregistrée sur cet appareil')}
  const r=await AppSacWord.remplir(rec.data,val,constatTexte(d),photos,sig,{photos:im.modele?{aLaSuite:true,hauteur:d.photosCompactes?2520000:3960000,zoom}:{zoom}}); // RGP / Env. : photos sous la signature (2 pages si possible)
  if(basses.length){if(grp)grp.basses.push(`${num||'constat '+d.id} : photo(s) ${basses.join(', ')}`);else alert(`Photo(s) ${basses.join(', ')} en basse qualité (introuvable(s) en qualité d'origine sur cet appareil). Retirez-les et ajoutez-les à nouveau, puis refaites le Word.`)}
  // courrier joint au modèle (ex. PMR invalide) : fichier séparé, pour que le PV tienne sur une feuille (Martin, 12/12)
  // « Enregistrer sous » dans le dernier dossier utilisé pour les Word (Martin, 18/12)
  const nomW=`${num||'constat-'+d.id}`.replace(/[^\w.-]+/g,'-');
  d.wordProduit=true;{const kd=drafts.findIndex(x=>x.id===d.id);if(kd>=0&&drafts[kd]!==d){drafts[kd].wordProduit=true;saveDrafts()}if(S.d===d)memoEnCours()} // un Word existe : son numéro n'est plus libérable
  if(!grp)sauver([{blob:r.fichier,nom:nomW+'.docx',dossier:'appsac-word'}].concat(r.courrier?[{blob:r.courrier,nom:nomW+'-courrier.docx',dossier:'appsac-word'}]:[]));
  journal('word_produit',d,{signe:!!(sig),zoom_plaque:!!zoom,points_manquants:c.manque,plaque_lue_conservee:d.plaqueLue?(plaqueD(d)===d.plaqueLue):'',groupe:!!grp});
  if(grp){if(sig&&!r.signee)grp.basses.push(`${num||'constat '+d.id} : signature non placée (ligne de signature introuvable dans le modèle)`);return {r,nomW,num}}
  if(sig&&!r.signee)alert('La signature n\'a pas pu être placée dans ce modèle (ligne de signature introuvable). Signalez-le avec le nom du modèle.');
  toast((r.courrier?'PV + courrier séparé. ':'')+(r.manquants.length?`Word créé. Champs du modèle non gérés : ${r.manquants.join(', ')}`:'Word créé sur l\'appareil')+(r.signee?' · signé':' · sans signature'));
 }catch(e){return stop('Word impossible : '+(e&&e.message||e))}
}
function dataUrlEnBlob(u){const [h,b]=u.split(',');const bin=atob(b);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:h.slice(5).split(';')[0]})}
function dimensions(blob){return new Promise(res=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);res({w:im.naturalWidth||4,h:im.naturalHeight||3})};im.onerror=()=>{URL.revokeObjectURL(u);res({w:4,h:3})};im.src=u})}
/* Photo pour le Word : qualité d'origine (fichier tel quel). Ré-encodée en pleine résolution seulement
 * si Word risquait de l'afficher mal : rotation EXIF (photo prise en portrait) ou format autre que JPEG/PNG. */
async function exifOrientation(file){
 try{const v=new DataView(await file.slice(0,131072).arrayBuffer());if(v.getUint16(0)!==0xFFD8)return 1;let o=2;
  while(o<v.byteLength-4){const mk=v.getUint16(o),len=v.getUint16(o+2);
   if(mk===0xFFE1&&v.getUint32(o+4)===0x45786966){const t=o+10,le=v.getUint16(t)===0x4949,ifd=t+v.getUint32(t+4,le),n=v.getUint16(ifd,le);
    for(let i=0;i<n;i++){const e=ifd+2+i*12;if(v.getUint16(e,le)===0x0112)return v.getUint16(e+8,le)}return 1}
   if((mk&0xFF00)!==0xFF00)break;o+=2+len}}catch(e){}
 return 1;
}
async function photoPV(file){
 const ori=await exifOrientation(file);
 if((/^image\/(jpeg|png)$/.test(file.type))&&ori===1)return file;
 return new Promise(res=>{
  const url=URL.createObjectURL(file),img=new Image();
  img.onload=()=>{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
   c.getContext('2d').drawImage(img,0,0);URL.revokeObjectURL(url);c.toBlob(b=>res(b||file),'image/jpeg',0.95)};
  img.onerror=()=>{URL.revokeObjectURL(url);res(file)};img.src=url;
 });
}
/* Champs des modèles RGP / Environnement (noms des colonnes du tableau de publipostage). */
const jetons=(t,d)=>{const v=valModele(d);return String(t||'').replace(/«([^«»\s]+)»/g,(m,c)=>Object.prototype.hasOwnProperty.call(v,c)&&v[c]!==''?v[c]:m)};
// Adresse de la personne au format des PV : « Rue, n° » (la localité suit dans le modèle : « à 7500 Tournai »).
const adresseP=d=>d.pRue!=null&&d.pRue!==''?[d.pRue.trim(),String(d.pNumA||'').trim()].filter(Boolean).join(', '):(d.pAdresse||'');
function valModele(d){
 const two=!!d.agent2,[y,,j]=(d.date||'').split('-'),[hh,mm]=(d.heure||'').split(':'),[ny,nm,nj]=(d.pNaiss||'').split('-');
 const parts=String(d.numero||'').split('/').map(x=>x.trim()).filter(Boolean);if(/^ENV$/i.test(parts[0]||''))parts.shift();
 const dt=d.date?new Date(d.date+'T12:00:00'):null,a2=agent2PV(d);
 const v={Initial:parts[0]||'',Numéro:parts[1]||'',Année:parts[2]||(y||'').slice(2),
  Jour_texte_:dt?dt.toLocaleDateString('fr-BE',{weekday:'long'}):'',Jour:j?String(+j):'',Mois:dt?dt.toLocaleDateString('fr-BE',{month:'long'}):'',Année1:y||'',Heures:hh||'',Minutes:mm||'',
  Ville_Village:villePV(d.ville),Rue_:d.rue||'',Numéro_de_maison_:d.num||'',Nom:nomPV(),
  Nom_2e_constatateur:two?' et '+a2:'',Pluriel_phrase_1:agentsPhrase(d),Abs:two?'absent à la clôture':'',
  Civilité_:d.pCiv||'',Nom_Contrevenant_:d.pNom||'',Prénom_Contrevenant_:d.pPrenom||'',
  Jour__Date_de_naissance_Contrevenant_:nj||'',Mois__Date_de_naissance_Contrevenant_:nm||'',Année__Date_de_naissance_Contrevenant:ny||'',
  Adresse_Contrevenant_et_du_TIT_De_lAu:adresseP(d),Ville_Village_Contrevenant_et_du_TIT_:d.pVille||'',Registre_National_Contrevenant_:d.pRN||'',Plaque_DIV:plaqueD(d),
  __dateCloture:fr(d.cloture),__renseignements:d.rensModele||'',__agent2:two?a2:''};
 // entreprise (Martin, 18/12) : dénomination et adresse reprises de la capture BCE / DIV, même sans nom de personne
 const im=infD(d)||{};
 if(estEntreprise(d)&&!d.pNom&&!d.pPrenom&&!champEntreprise(im,'nom')&&nomEntreprise(d)){v.Nom_Contrevenant_=nomEntreprise(d);v.Civilité_=''}
 for(const c of (im.champs||[]).filter(x=>!CHAMPS_CONNUS.has(x))){const g=devinerExtra(c,d);if(g&&!String((d.extra||{})[c]||'').trim())v[c]=g}
 const ex={};for(const [k,x] of Object.entries(d.extra||{}))if(String(x||'').trim())ex[k]=x;
 return Object.assign(v,ex);
}
/* Modèle « entreprise » : la personne visée est une société (titre du cadre ENTREPRISE / SOCIÉTÉ, ou nom du modèle). */
const estEntreprise=d=>{const i=infD(d)||{};if(i.modele&&i.cible)return i.cible==='ent';return /entreprise|soci[ée]t[ée]|firme/i.test([i.personne,i.sous,i.titre].join(' '))};
const nomEntreprise=d=>String(d.bceNom||'').trim(); // la forme légale n'est plus demandée (Piet, 23/12)
const normC=c=>String(c||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/_+/g,' ');
/* Champs propres à un modèle entreprise (noms libres) : rôle deviné d'après le nom du champ. */
function roleExtra(c){const n=normC(c);
 if(/(entreprise|bce|tva|societe|firme)/.test(n)&&/(num|\bn\b|n°|nr|numero|bce|tva)/.test(n)&&!/adresse|rue|ville|localite/.test(n))return'num';
 if(/adresse|\brue\b|siege/.test(n))return'adr';
 if(/ville|localite|commune|code postal|\bcp\b/.test(n))return'ville';
 if(/forme/.test(n))return'forme';
 if(/entreprise|societe|denomination|raison|firme/.test(n))return'nom';
 return'';}
const champEntreprise=(im,role)=>(im.champs||[]).filter(x=>!CHAMPS_CONNUS.has(x)).some(c=>roleExtra(c)===role);
function devinerExtra(c,d){const r=roleExtra(c);
 return r==='num'?(d.bceNum||''):r==='nom'?nomEntreprise(d):r==='forme'?(d.bceForme||''):r==='adr'?adresseP(d):r==='ville'?(d.pVille||''):'';}
function exportWordProvisoire(d){
 const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Constat</title>
 <style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt}h3{text-align:center}.sub{text-align:center}.ref{text-align:right}.cit{font-style:italic}.grid2 div{margin-bottom:6px}b{display:block}.note{color:#9A5B00}</style></head>
 <body><p style="color:#B00">BROUILLON D'ESSAI — version de test AppSAC, ne pas utiliser comme constat.</p>${paper(d,true)}</body></html>`;
 telecharger(new Blob(['﻿',html],{type:'application/msword'}),`constat-essai-${String(d.numero||d.id).replace(/[^\w-]+/g,'-')}.doc`);
}
function exportExcel(){
 if(!window.XLSX){toast('Bibliothèque Excel non chargée');return}
 const wb=XLSX.utils.book_new(); let n=0;
 ['statio','rgp','env'].forEach(m=>{
  const rows=drafts.filter(d=>d.mat===m).map(d=>{const [y,mo,j]=(d.date||'').split('-');const [hh,mm]=(d.heure||'').split(':');const i=infD(d)||{};
   // Stationnement : le modèle Word affiche «Initial»«Numéro» (ex. 7 + 239) → Numéro sans le code agent
   const numSeul=m==='statio'&&CFG.codeStatio&&String(d.numero||'').startsWith(CFG.codeStatio)?String(d.numero).slice(CFG.codeStatio.length):(d.numero||'');
   const base={Initial:m==='statio'?CFG.codeStatio:(CFG.initiales||initialesDe(MOI)),Numéro:numSeul,Nom:nomPV(),Jour:j||'',Mois:mo||'',Année:y||'',Heures:hh||'',Minutes:mm||''};
   const lieu={Ville_Village:d.ville||'',Rue_:d.rue||'',à_prox__opposé_au_:d.qual||'',N_Maison_:d.num||''};
   const ag={Nom_2e_constatateur:d.agent2?'et '+agent2PV(d):'',Pluriel_phrase_1:agentsPhrase(d),Abs:d.agent2?'absent à la clôture':''};
   const fin={Infraction:i.titre||'',Photos:(d.photos||[]).length,Cloture:fr(d.cloture)};
   if(m==='statio') return Object.assign(base,{Plaque:plaqueD(d),Voiture__Marque:d.marque||''},lieu,ag,fin);
   return Object.assign(base,lieu,{Nom_personne:d.pNom||'',Prenom_personne:d.pPrenom||'',Adresse_personne:d.pAdresse||'',Document:d.docDesc||'',Constatation:d.constatLibre||''},ag,fin);
  });
  if(rows.length){XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),MAT[m].nom.slice(0,28));n++;}
 });
 if(!n){toast('Aucun brouillon à exporter');return}
 const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
 sauver([{blob:new Blob([out],{type:MIME.xlsx}),nom:`constats-essai-${today()}.xlsx`,dossier:'appsac-exports'}]);
}

/* ── Géolocalisation : seulement sur demande, proposition à valider ── */
function proposerAdresse(){
 if(!navigator.geolocation){S.geo={err:'Position indisponible sur cet appareil.'};render();return}
 toast('Recherche de la position…');
 navigator.geolocation.getCurrentPosition(async pos=>{
  try{
   const {latitude:lat,longitude:lon}=pos.coords;
   const r=await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat.toFixed(6)}&lon=${lon.toFixed(6)}&format=json&accept-language=fr&zoom=18`);
   const j=await r.json(); const a=j.address||{};
   S.geo={rue:a.road||a.pedestrian||'',num:a.house_number||'',ville:a.village||a.suburb||a.town||a.city||''};
   if(!S.geo.rue) S.geo={err:'Aucune rue trouvée pour cette position. Saisissez l\'adresse.'};
  }catch(e){S.geo={err:'Service d\'adresse injoignable. Saisissez l\'adresse.'}}
  render();
 },()=>{S.geo={err:'Position refusée ou indisponible.'};render()},{enableHighAccuracy:true,timeout:15000,maximumAge:30000});
}

/* ── Événements ── */
function suivant(){
 const d=S.d, nom=steps(d)[S.step];
 if(nom==='Photos'&&!d.photos.length&&!(d.mat!=='statio'&&d.sansPhoto)){toast(d.mat==='statio'?'Ajoutez au moins une photo de la preuve':'Ajoutez une photo, ou cochez « Constat sans photo »');return}
 if(nom==='Photos'&&!d.type){go('infraction');return}
 go('wizard',{step:S.step+1});
}
function lireCfgForm(){
 const c=clone(CFG);
 c.codeStatio=(($('#codeStatio')||{}).value||'').replace(/\D/g,'');
 const np=$('#nomPV');if(np)c.nomPV=np.value.trim()===nomCourt(PROFIL.prenom,PROFIL.nom)?'':np.value.trim();
 c.initiales=(($('#initiales')||{}).value||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
 for(const m of ['statio','rgp','env']){const el=$('#next_'+m);const n=el?parseInt(el.value,10):NaN;if(n>0)c.next[m]=n;}
 return c;
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.closest('#savebox,#impbox'))return;
 if(t.dataset.go)return go(t.dataset.go);
 if(t.dataset.deldraft){S.confirmDel=t.dataset.deldraft;return render()}
 if(t.dataset.delno){S.confirmDel='';return render()}
 if(t.dataset.delok||t.dataset.delerr){const id=t.dataset.delok||t.dataset.delerr,err=!!t.dataset.delerr;S.confirmDel='';
  if(id==='encours'){const d=ENCOURS&&ENCOURS.d;let lib='';if(err&&d&&!numDejaSauve(d))lib=libererNumero(d);oublierEnCours();if(d&&!drafts.some(x=>x.id===d.id)){annulerRappel(d.id);oterPhotosOrphelines(d)}render();return toast('Constat en cours abandonné'+(lib?` · n° ${lib} libéré`:''))}
  const d=drafts.find(x=>String(x.id)===id);if(!d)return render();
  const lib=err?libererNumero(d):'';
  drafts=drafts.filter(x=>x!==d);saveDrafts();if(ENCOURS&&ENCOURS.d&&ENCOURS.d.id===d.id)oublierEnCours();annulerRappel(d.id);oterPhotosOrphelines(d);render();return toast('Brouillon supprimé'+(lib?` · n° ${lib} libéré`:''))}
 if(t.id==='dlsel')return exportGroupe();
 if(t.id==='ecgo')return reprendreEnCours();
 if(t.id==='ecdel'){S.confirmDel='encours';return render()}
 if(t.dataset.rappelopen)return ouvrirConstat(t.dataset.rappelopen,'Faits');
 if(t.dataset.rappelvu){const r=rappelDe(+t.dataset.rappelvu);if(r){r.vu=true;saveRappels()}return render()}
 if(t.id==='p2ouvre'){S.d.p2Ouvert=true;return render()}
 if(t.id==='p2now'){S.d.heure2=nowT();annulerRappel(S.d.id);render();return toast('Heure du second passage notée : vérifiez-la')}
 if(t.id==='rapon'){const due=planifierRappel(S.d);render();return toast(`Rappel du second passage à ${hm(due)}`)}
 if(t.id==='rapoff'){annulerRappel(S.d.id);return render()}
 if(t.id==='import')return ouvrirImport();
 if(t.dataset.impgrp)return ouvrirImport(t.dataset.impgrp);
 if(t.dataset.mat){const nd=blank(t.dataset.mat);if(nd.mat!=='statio')return go('cible',{d:nd,step:0,geo:null});journal('constat_cree',nd,{depuis_signalement:!!nd.depuisSignalement});return go('wizard',{d:nd,step:0,geo:null})}
 if(t.dataset.cible){S.d.cible=t.dataset.cible;journal('constat_cree',S.d,{depuis_signalement:!!S.d.depuisSignalement});return go('wizard',{step:0,geo:null})}
 if(t.dataset.nb&&S.d){const [k,dl]=t.dataset.nb.split(':');const dv=+dl;if(k==='nbDoc')return changeNbDoc(docsDe(S.d).length+dv);const mn=minNb(k,S.d),c0=parseInt(S.d[k],10);S.d[k]=String(Math.min(99,Math.max(mn,(isNaN(c0)?(mn?1:0):c0)+dv)));return render()}
 if(t.id==='reapprens'&&S.d){const nv=adapterRens(S.d.rensBase,S.d);if(nv!=null){S.d.rensModele=nv;S.d.rensAuto=nv;S.d.rensMain=false;S.d.texteRelu=false}return render()}
 if(t.id==='reappsac'&&S.d){const nv=adapterDepot(S.d.constatBase,S.d);if(nv!=null){S.d.constatModele=nv;S.d.constatAuto=nv;S.d.constatMain=false;S.d.texteRelu=false}return render()}
 if(t.dataset.cible2){if((S.d.cible||'phys')!==t.dataset.cible2){S.d.cible=t.dataset.cible2;S.d.type='';S.d.modele='';S.d.conf={}}return go('infraction')}
 if(t.dataset.type){S.cherche='';S.d.type=t.dataset.type;S.d.modele='';S.d.conf={};
  // second passage : rappel automatique 10 min après la photo principale (Martin, 18/12)
  if(estP2(S.d)&&!S.d.heure2&&!rappelDe(S.d.id)){const due=planifierRappel(S.d);setTimeout(()=>toast(`Second passage : rappel à ${hm(due)}`),50)}
  return go('wizard',{step:1})}
 if(t.dataset.fam){const ms=MODELES.filter(m=>m.mat===S.d.mat&&m.famille===t.dataset.fam&&cibOf(m)===(S.d.cible||'phys'));if(ms.length===1)return choisirModele(ms[0]);return go('variante',{fam:t.dataset.fam})}
 if(t.dataset.modele){const m=MODELES.find(x=>x.cle===t.dataset.modele);if(m)return choisirModele(m);return}
 if(t.dataset.step!==undefined)return go('wizard',{step:+t.dataset.step});
 if(t.dataset.goinf!==undefined)return go('infraction');
 if(t.dataset.open){const d=drafts.find(x=>String(x.id)===t.dataset.open);if(d){
  // modifications non enregistrées de ce brouillon : reprises plutôt que perdues
  if(ENCOURS&&ENCOURS.d&&ENCOURS.d.id===d.id&&JSON.stringify(ENCOURS.d)!==JSON.stringify(d))return reprendreEnCours();
  const c=clone(d);go('wizard',{d:c,step:steps(c).length-1,geo:null});}return}
 if(t.dataset.usephoto){const p=S.d.photos[+t.dataset.usephoto];if(p&&p.date){S.d.date=p.date;S.d.heure=p.heure;render();toast('Date et heure des faits reprises de la photo')}return}
 if(t.dataset.mainphoto){const k=+t.dataset.mainphoto;const [ph]=S.d.photos.splice(k,1);S.d.photos.unshift(ph);render();toast('Photo placée en premier : elle sera en grand dans le Word');return appliquerPhotoPrincipale(S.d)}
 if(t.dataset.delphoto){const k=+t.dataset.delphoto;S.d.photos.splice(k,1);render();if(k===0&&S.d.photos.length)appliquerPhotoPrincipale(S.d);return}
 if(t.dataset.zoomph)return ouvrirZoom(+t.dataset.zoomph);
 if(t.id==='delzoom'){delete S.d.zoomPlaque;render();return toast('Zoom de la plaque retiré')}
 if(t.id==='next')return suivant();
 if(t.id==='prev'){if(S.step===1){return go('infraction')}return go('wizard',{step:S.step-1})}
 if(t.id==='geo')return proposerAdresse();
 if(t.id==='ocr')return ouvrirLecture();
 if(t.id==='plaqmode'&&S.d){S.d.plaqueBrut=!S.d.plaqueBrut;S.d.plaque=S.d.plaqueBrut?plaquePV(S.d.plaque):plaqueNue(S.d.plaque);render();const el=$('#plaque');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}return}
 if(t.id==='geook'){const g=S.geo;Object.assign(S.d,{rue:g.rue,num:g.num||S.d.num,lieuSource:''});if(g.ville){const v=VILLES.find(x=>x.toLowerCase()===g.ville.toLowerCase());if(v)S.d.ville=v;}S.geo=null;render();return toast('Adresse reprise : vérifiez-la')}
 if(t.id==='fill'){const d=S.d;const nom=steps(d)[S.step];const champs=nom==='Faits'?['plaque','marque']:nom==='Dépôt'?['depNature','docType','docSac','docPosSac','docEndroit']:nom==='Mégot'?['megAttitude','megDiscussion']:nom==='Lieu'?['ville','rue','qual','num']:(infD(d)||{}).modele?['pNom','pPrenom','pRue','pNumA','pCiv','pNaiss','pVille','pRN']:['pNom','pPrenom','pAdresse','docDesc'];champs.forEach(k=>{if(!d[k]&&DEMO[k]!=null)d[k]=DEMO[k]});render();return toast('Champs vides remplis avec des valeurs fictives')}
 if(t.id==='donnenum'){attribuerNumero(S.d);render();return toast('Numéro attribué : corrigeable dans le champ')}
 if(t.id==='save'){attribuerNumero(S.d);journal('brouillon_enregistre',S.d);const k=drafts.findIndex(x=>x.id===S.d.id);k>=0?drafts[k]=clone(S.d):drafts.unshift(clone(S.d));if(S.d.agent2){try{localStorage.setItem(K_BIN,S.d.agent2)}catch(e){}}if(saveDrafts()){oublierEnCours();toast('Brouillon enregistré sur cet appareil');go('redac')}return}
 if(t.id==='word')return exportWord(S.d);
 if(t.id==='photosnum')return exportPhotos(S.d);
 if(t.id==='ipadj'){ajusterIpalle();return}
 if(t.id==='ajdepot'){const x=texteReleves(S.d),im=infD(S.d)||{},ch=im.modele?'constatModele':im.statut==='a_integrer'?'constatLibre':'complement';if(x&&!(S.d[ch]||'').includes(x)){S.d[ch]=((S.d[ch]||'').trim()+' '+x).trim();S.d.texteRelu=false}render();return toast('Ajouté à la fin : relisez et adaptez le texte')}
 if(t.id==='copiefiche')return copierTexte(texteFiche(ficheConstat(S.d)).replace(/\r\n/g,'\n'));
 if(t.id==='xlsx'){journal('excel_exporte',null,{brouillons:drafts.length});return exportExcel()}
 if(t.id==='journal')return exportJournal();
 if(t.id==='savecfg'){CFG=lireCfgForm();saveCfg();render();return toast('Numérotation enregistrée')}
 if(t.id==='delsig'){if(confirm('Retirer votre signature de cet appareil ?')){AppSacWord.Stock.oter('photos',uid+'|signature').then(()=>{MA_SIG='';render()})}return}
 if(t.dataset.delfam){const mt=t.dataset.delfam,sel=$('#delfam_'+mt),f=sel&&sel.value;const l=MODELES.filter(m=>m.mat===mt&&m.famille===f);if(l.length&&confirm(`Retirer les ${l.length} modèle(s) « ${f} » de cet appareil (personne physique et entreprise) ?`)){Promise.all(l.map(m=>AppSacWord.Stock.oter('modeles',m.cle))).then(chargerModeles).then(()=>{render();toast(`${l.length} modèle(s) « ${f} » retiré(s)`)})}return}
 if(t.dataset.delmod){if(confirm('Retirer ce modèle de cet appareil ?')){AppSacWord.Stock.oter('modeles',t.dataset.delmod).then(chargerModeles).then(render)}return}
 if(t.id==='purge'){if(confirm('Effacer tous vos brouillons de test sur cet appareil ? Les numéros attribués par l\'appli (sans Word produit) sont libérés.')){[...drafts].sort((a,b)=>(+b.numAuto||0)-(+a.numAuto||0)).forEach(libererNumero);drafts=[];saveDrafts();render()}return}
});
document.addEventListener('input',e=>{
 if(e.target.id==='cherche')return filtrerInfractions();
 if(e.target.id==='nomPV')return;
 if(e.target.dataset.p2){const k=e.target.dataset.p2,l=listeP2().filter(x=>x!==k);if(e.target.checked)l.push(k);CFG.p2=l;saveCfg();e.target.closest('.chk').classList.toggle('on',e.target.checked);return}
 if(e.target.id==='nom2PV'){if(!S.d||!S.d.agent2)return;const v=e.target.value.trim();CFG.nomsPV=Object.assign({},CFG.nomsPV);if(v&&v!==(AG_PV[S.d.agent2]||S.d.agent2))CFG.nomsPV[S.d.agent2]=v;else delete CFG.nomsPV[S.d.agent2];saveCfg();if($('.paper'))$('.paper').innerHTML=paper(S.d,false);return}
 if(['codeStatio','initiales','next_statio','next_rgp','next_env'].includes(e.target.id)){
  const c=lireCfgForm();for(const m of ['statio','rgp','env']){const ex=$('#ex_'+m);if(ex)ex.textContent=formatNumero(m,c.next[m],null,c);}
  return;
 }
 if(e.target.dataset.choix&&S.d){S.d.choix=S.d.choix||{};S.d.choix[e.target.dataset.choix]=e.target.value;render();return}
 if(e.target.dataset.doc!=null&&S.d){const [k,f]=e.target.dataset.doc.split('|');S.d.docs=docsDe(S.d).map(x=>Object.assign({},x));if(S.d.docs[+k])S.d.docs[+k][f]=e.target.value;return}
 if(e.target.dataset.nbin&&S.d){if(e.target.dataset.nbin!=='nbDoc')S.d[e.target.dataset.nbin]=e.target.value;return}
 if(e.target.dataset.pg&&S.d){const [g,r]=e.target.dataset.pg.split('|');parSet(S.d,g,r,e.target.value);return}
 if(e.target.dataset.x&&S.d){S.d.extra=Object.assign({},S.d.extra);S.d.extra[e.target.dataset.x]=e.target.value;return}
 if(e.target.dataset.role!=null&&S.d){const p=S.d.photos[+e.target.dataset.role];if(p)p.role=e.target.value;return}
 const k=e.target.dataset.k;if(!k||!S.d)return;
 if(e.target.type==='checkbox'){if(k.startsWith('conf.'))S.d.conf[k.slice(5)]=e.target.checked;else S.d[k]=e.target.checked;render();return}
 if(k==='plaque'){const el=e.target;
  if(S.d.plaqueBrut){S.d.plaque=el.value.toUpperCase().replace(/\s+/g,' ').trimStart()}
  else{S.d.plaque=plaqueNue(el.value);const auBout=el.selectionStart===el.value.length,f=plaqueForme(S.d.plaque);
   // reformatage seulement si le curseur est en fin de saisie et hors effacement, pour ne pas gêner une correction
   if(auBout&&e.inputType!=='deleteContentBackward'&&el.value!==f){el.value=f;el.setSelectionRange(f.length,f.length)}}
  const w=$('#plaqwarn');if(w)w.textContent=(!S.d.plaque||plaqueOk(S.d.plaque,S.d.plaqueBrut))?'':PLAQ_WARN;
 }else S.d[k]=e.target.value;
 if(k==='heure2'&&S.d.heure2)annulerRappel(S.d.id);
 if(k==='date')majBinomeDate(S.d);
 if(k==='agent2')S.d.agent2Auto=false;
 if(['rue','num','ville'].includes(k))S.d.lieuSource='';
 if(k==='agent2'){if(!S.d.agent2)S.d.abs2=false;render()}
 if(k==='megLieu')render();
 if((k==='numero'||k==='cloture')&&$('.paper'))$('.paper').innerHTML=paper(S.d,false);
});
document.addEventListener('change',async e=>{
 if(e.target.dataset&&e.target.dataset.nbin&&S.d){const k=e.target.dataset.nbin;let n=Math.max(minNb(k,S.d),parseInt(e.target.value,10)||0);if(n>99)n=99;if(k==='nbDoc')return changeNbDoc(n);S.d[k]=String(n);return render()}
 if(e.target.dataset&&e.target.dataset.sel!==undefined){const id=String(e.target.dataset.sel);S.sel=S.sel.filter(x=>x!==id);if(e.target.checked)S.sel.push(id);return render()}
 if(e.target.id==='selall'){S.sel=e.target.checked?drafts.map(d=>String(d.id)):[];return render()}
 if(e.target.id==='ipzone'){S.d.ipZone=e.target.value;render();return}
 if(e.target.id==='iptype'){S.d.ipType=e.target.value;render();return}
 if(e.target.id==='metaident'){CFG.metaIdentite=e.target.checked;saveCfg();return toast(e.target.checked?'Identité incluse dans la fiche et les photos':'Identité retirée de la fiche et des photos')}
 if(e.target.dataset.famille||e.target.dataset.variante){const cle=e.target.dataset.famille||e.target.dataset.variante;const v=await AppSacWord.Stock.lire('modeles',cle);const val=e.target.value.trim();if(v&&val){if(!v.famille)Object.assign(v,familleVariante(v.nom));v[e.target.dataset.famille?'famille':'variante']=cap(val);await AppSacWord.Stock.poser('modeles',cle,v);await chargerModeles();render();toast('Enregistré')}return}
 if(e.target.dataset.modcible){const cle=e.target.dataset.modcible;const v=await AppSacWord.Stock.lire('modeles',cle);const val=e.target.value;if(v){const nc=cleStock(v.nom,val);if(nc===cle)return;if(await AppSacWord.Stock.lire('modeles',nc)){alert('Un modèle « '+v.nom+' » existe déjà pour '+LIB_CIBLE[val].toLowerCase()+'. Retirez-le d\'abord si vous voulez le remplacer.');await chargerModeles();render();return}v.cible=val;await AppSacWord.Stock.poser('modeles',nc,v);await AppSacWord.Stock.oter('modeles',cle);await chargerModeles();render();toast('Modèle classé : '+LIB_CIBLE[val].toLowerCase())}return}
 if(e.target.dataset.modmat){const cle=e.target.dataset.modmat;const v=await AppSacWord.Stock.lire('modeles',cle);if(v){v.mat=e.target.value;if((INF[v.type]||{}).mat!==v.mat)v.type='';await AppSacWord.Stock.poser('modeles',cle,v);await chargerModeles();render();toast('Matière enregistrée')}return}
 if(e.target.dataset.assoc){const cle=e.target.dataset.assoc;const v=await AppSacWord.Stock.lire('modeles',cle);if(v){v.type=e.target.value;await AppSacWord.Stock.poser('modeles',cle,v);await chargerModeles();render();toast('Association enregistrée')}return}
 if(e.target.id==='sigf'){const f=e.target.files[0];if(!f)return;
  try{const n=await signatureNette(f);await AppSacWord.Stock.poser('photos',uid+'|signature',{data:await n.blob.arrayBuffer(),type:'image/png',w:n.w,h:n.h});await chargerSignature();render();toast('Signature enregistrée sur cet appareil')}catch(err){toast('Signature non enregistrée')}
  return}
 const mSec=/^modf_(phys|ent)_(rgp|env)$/.exec(e.target.id||'');
 if(e.target.id==='modf'||e.target.id==='modf2'||mSec){
  let ok=0;const refus=[];
  for(const f of [...e.target.files]){
   if(/\.doc$/i.test(f.name)){refus.push(`${f.name} : ancien format Word (.doc). Ouvrez-le dans Word puis « Enregistrer sous » au format .docx, sans rien changer d'autre.`);continue}
   try{const buf=await f.arrayBuffer();await AppSacWord.analyser(buf);const info=await AppSacWord.infosModele(buf);const type=devinerType(f.name);
    const cib=type?'phys':mSec?mSec[1]:e.target.id==='modf2'?(S.d&&S.d.cible)||'phys':'phys';
    await AppSacWord.Stock.poser('modeles',cleStock(f.name,cib),Object.assign({nom:f.name,type,cible:cib,data:buf,ajoute:Date.now(),info,mat:type?'statio':info.mat||(mSec?mSec[2]:'')},familleVariante(f.name)));ok++}
   catch(err){refus.push(`${f.name} : ${err.message||err}`)}
  }
  await chargerModeles();render();
  if(refus.length)alert(`${ok} modèle(s) ajouté(s).\n\nRefusé(s) :\n${refus.join('\n')}`);else toast(`${ok} modèle(s) ajouté(s) sur cet appareil`);
  return;
 }
 if(e.target.dataset.k==='plaque'){const w=$('#plaqwarn');if(w)w.textContent=(!S.d.plaque||plaqueOk(S.d.plaque,S.d.plaqueBrut))?'':PLAQ_WARN;}
 if(e.target.id==='ph'){
  const d=S.d,files=[...e.target.files].slice(0,MAX_PHOTOS-d.photos.length),avant=d.photos[0]&&d.photos[0].hash;
  for(const f of files){const dt=await exifDate(f);const h=await sha256(f);
   let px='';try{const b=await photoPV(f);if(b&&h&&window.AppSacWord){await AppSacWord.Stock.poser('photos',uid+'|'+h,b);const dm=await dimensions(b);px=`${dm.w} × ${dm.h} px`}}catch(err){}
   // « récente » : prise à l'instant (date de prise de vue, sinon date du fichier) → la position de l'appareil peut servir
   const tp=dt&&dt.date?new Date(`${dt.date}T${dt.heure||'00:00'}:00`).getTime():f.lastModified||0;
   const ph={date:dt&&dt.date||'',heure:dt&&dt.heure||'',hash:h,px,thumb:await vignette(f),recente:!!tp&&Math.abs(Date.now()-tp)<15*60000};
   if(dt&&dt.lat!=null){ph.lat=+dt.lat.toFixed(6);ph.lon=+dt.lon.toFixed(6)}
   d.photos.push(ph);}
  if(files.length)d.sansPhoto=false;
  render();
  if(d.photos[0]&&d.photos[0].hash!==avant)appliquerPhotoPrincipale(d);
  else toast(`${files.length} photo(s) ajoutée(s), rien n'est envoyé`);
 }
});

/* ── Démarrage ── */
(async()=>{
 try{const {data:p}=await sb.from('profiles').select('prenom,nom').eq('id',uid).maybeSingle();PROFIL={prenom:(p&&p.prenom)||'',nom:(p&&p.nom)||''};MOI=[p&&p.prenom,p&&p.nom].filter(Boolean).join(' ')||(user.email||'Agent').split('@')[0];}catch(e){}
 try{const {data}=await sb.rpc('appsac_partenaires');AGENTS=(data||[]).map(a=>{if(typeof a==='string')return a;const n=[a.prenom,a.nom].filter(Boolean).join(' ');if(n&&a.nom)AG_PV[n]=nomCourt(a.prenom,a.nom);return n}).filter(Boolean);}catch(e){}
 await chargerPlanning();
 if(window.AppSacWord){await chargerModeles();await chargerSignature();}
 envoyerJournal();
 render();
 armerRappels();verifierRappels();
 // ouvert depuis la notification du rappel
 const rp=params.get('rappel');if(rp){const r=rappelDe(+rp);if(r){r.vu=true;saveRappels()}history.replaceState(null,'',location.pathname);ouvrirConstat(rp,'Faits')}
})();
document.addEventListener('input',()=>{if(S.d)memoBientot()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)memoEnCours();else verifierRappels()});
window.addEventListener('pagehide',memoEnCours);
render();
};
