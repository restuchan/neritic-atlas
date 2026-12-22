// Broad study windows for learning. Bounds do not represent protected-area boundaries.
const reef=['Coral reefs','Coastal waters'], reefId=['Terumbu karang','Perairan pesisir'];
function area(id,name,country,lon,lat,bounds,brief,source,habitat=reef,habitatId=reefId) {
  return {id,name,country,lon,lat,bounds,brief,source,habitat,habitatId};
}
export const museumRegions=[
  area('banda-islands','Banda Islands','Indonesia',129.9,-4.55,[129.4,-5,130.4,-4.1],
    ['Reefs and steep island shores frame the Banda Islands in the eastern Indonesian sea.','Terumbu dan pesisir pulau yang curam mengelilingi Kepulauan Banda di laut Indonesia timur.'],
    'https://sharkrayareas.org/portfolio-item/banda-islands-isra/'),
  area('new-caledonia','New Caledonia lagoons','New Caledonia',165.4,-21.4,[163,-23,168,-19],
    ['A chain of lagoons and reefs includes coastal mangroves and seagrass habitats.','Rangkaian laguna dan terumbu ini mencakup mangrove pesisir serta habitat lamun.'],
    'https://whc.unesco.org/en/list/1115/',['Coral reefs','Mangroves','Seagrass'],['Terumbu karang','Mangrove','Lamun']),
  area('papahanaumokuakea','Papahānaumokuākea','United States',-177.5,28.5,[-179.5,27,-175.5,30],
    ['The northwestern Hawaiian archipelago extends across remote ocean waters. This window samples its western end.','Kepulauan Hawaii barat laut membentang di perairan samudra terpencil. Jendela ini mencakup ujung baratnya.'],
    'https://whc.unesco.org/en/list/1326/',['Coral reefs','Open ocean'],['Terumbu karang','Laut terbuka']),
  area('malpelo','Malpelo','Colombia',-81.6,4,[ -82.2,3.4,-81,4.6],
    ['Steep submerged walls surround this remote rocky island in the eastern tropical Pacific.','Dinding bawah laut yang curam mengelilingi pulau berbatu terpencil di Pasifik tropis timur.'],
    'https://whc.unesco.org/en/list/1216/',['Rocky shores','Open ocean'],['Pesisir berbatu','Laut terbuka']),
  area('cocos-island','Cocos Island','Costa Rica',-87.06,5.53,[-87.6,5,-86.5,6],
    ['The isolated island and surrounding waters are part of the eastern tropical Pacific.','Pulau terpencil dan perairan di sekitarnya merupakan bagian dari Pasifik tropis timur.'],
    'https://whc.unesco.org/en/list/820/',['Rocky shores','Open ocean'],['Pesisir berbatu','Laut terbuka']),
  area('sanganeb','Sanganeb and Dungonab','Sudan',37.4,21.7,[36.9,20.7,38.1,22.7],
    ['Red Sea reef systems include Sanganeb Atoll and the coastal waters of Dungonab Bay.','Sistem terumbu Laut Merah ini mencakup Atol Sanganeb dan perairan pesisir Teluk Dungonab.'],
    'https://whc.unesco.org/en/list/262/',['Coral reefs','Mangroves','Coastal waters'],['Terumbu karang','Mangrove','Perairan pesisir'])
];
