// Institutional records for selected historical anchors; these document the
// named site or its setting. None purports to supply the game boundaries.
const heritageSites = {
  edinburgh: 728,
  bruges: 996,
  lyon: 872,
  florence: 174,
  venice: 394,
  naples: 726,
  seville: 383,
  cairo: 89,
  aleppo: 21,
  timbuktu: 119,
  kilwa: 144,
  khami: 365,
  "mbanza-kongo": 1511,
  vijayanagara: 241,
  malacca: 1223,
  beijing: 439,
  kyoto: 688,
  taos: 492,
  cusco: 273,
  "chan-chan": 366,
  "haida-gwaii": 157,
  thingvellir: 1152,
  kuk: 887,
  "budj-bim": 1577,
  "nan-madol": 1503,
};

export const provinceSources = {
  ...Object.fromEntries(
    Object.entries(heritageSites).map(([id, number]) => [
      id,
      `https://whc.unesco.org/en/list/${number}/`,
    ]),
  ),
  genoa: "https://sabliguria.cultura.gov.it/wp-content/uploads/2025/01/Lercari_Nobilta_civica_Genova.pdf",
  antwerp: "https://www.metmuseum.org/essays/burgundian-netherlands-court-life-and-patronage",
  scalloway: "https://www.historicenvironment.scot/visit/all/jarlshof-prehistoric-and-norse-settlement/history-and-stories/",
  palma: "https://portalinvestigacio.uib.es/documentos/6046d282118f6b207793d81a",
  donegal: "https://heritageireland.ie/visit/places-to-visit/donegal-castle/",
  calais:
    "https://www.archivespasdecalais.fr/patrimoines/Decouvrir/Patrimoine-architectural/L-eglise-Notre-Dame-de-Calais",
  brittany:
    "https://archives.loire-atlantique.fr/44/l-union-a-la-france-1491-1570/c_23801",
  granada: "https://artistproject.metmuseum.org/toah/ht/08/eusi.html",
  pamplona: "https://artistproject.metmuseum.org/toah/ht/08/eusi.html",
  tenochtitlan: "https://www.metmuseum.org/essays/tenochtitlan",
  tzintzuntzan:
    "https://www.inah.gob.mx/zonas/zona-arqueologica-de-tzintzuntzan",
  nodena: "https://hampsonmuseum.cast.uark.edu/nodena",
  caguana: "https://npgallery.nps.gov/AssetDetail/NRIS/92001671",
  lapaha: "https://whc.unesco.org/en/tentativelists/5167/",
  antarctica:
    "https://www.bas.ac.uk/about/education-and-schools/antarctic-factsheet/",
  svalbard:
    "https://nettarkiv.npolar.no/cruise-handbook.npolar.no/en/svalbard/history.html",
  "southwest-australia":
    "https://www.noongarculture.org.au/wp-content/uploads/2019/09/Living-Culture-Living-Land.pdf",
};
