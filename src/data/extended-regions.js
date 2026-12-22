const reef=['Coral reefs','Coastal waters'], reefId=['Terumbu karang','Perairan pesisir'];
function area(id,name,country,lon,lat,bounds,brief,source) {
  return {id,name,country,lon,lat,bounds,brief,source,habitat:reef,habitatId:reefId};
}
export const extendedRegions=[
  area('bunaken','Bunaken','Indonesia',124.77,1.62,[124.5,1.35,125.1,1.9],
    ['The waters around Bunaken frame steep reef slopes and coastal islands.','Perairan sekitar Bunaken mencakup lereng terumbu dan pulau-pulau pesisir.'],'https://www.unesco.org/en/mab/bunaken-tangkoko-minahasa'),
  area('komodo','Komodo','Indonesia',119.5,-8.55,[119.1,-9,120,-8.1],
    ['Strong currents and coral reefs surround the islands of Komodo.','Arus kuat dan terumbu karang mengelilingi pulau-pulau Komodo.'],'https://www.unesco.org/en/mab/komodo'),
  area('derawan','Derawan','Indonesia',118.25,2.28,[117.8,1.8,119,3],
    ['The Derawan islands lie off the coast of East Kalimantan.','Kepulauan Derawan berada di lepas pantai Kalimantan Timur.'],'https://www.indonesia.travel/'),
  area('tubbataha','Tubbataha','Philippines',119.85,8.9,[119.5,8.4,120.2,9.3],
    ['The Tubbataha reefs rise in the Sulu Sea, supporting reef and open-water life.','Terumbu Tubbataha menjulang di Laut Sulu dan mendukung kehidupan terumbu serta laut terbuka.'],'https://whc.unesco.org/en/list/653/'),
  area('aldabra','Aldabra Atoll','Seychelles',46.4,-9.4,[46, -9.7,46.8,-9.1],
    ['Aldabra surrounds a shallow lagoon with coral reefs and seagrass habitats.','Aldabra mengelilingi laguna dangkal dengan terumbu dan habitat lamun.'],'https://whc.unesco.org/en/list/185/'),
  area('belize','Belize Barrier Reef','Belize',-87.6,17.2,[-88.2,15.8,-87,18.4],
    ['Reefs, cayes and lagoons extend along the Belize coast.','Terumbu, pulau kecil, dan laguna membentang di sepanjang pesisir Belize.'],'https://whc.unesco.org/en/list/764/'),
  area('palau','Rock Islands','Palau',134.4,7.2,[134,6.8,134.8,7.6],
    ['Limestone islands shelter lagoons and reef habitats in southern Palau.','Pulau kapur melindungi laguna dan habitat terumbu di Palau selatan.'],'https://whc.unesco.org/en/list/1386/'),
  area('ningaloo','Ningaloo Coast','Australia',113.7,-22.8,[113,-24.5,114.5,-21],
    ['A nearshore reef follows the arid western Australian coast.','Terumbu dekat pantai mengikuti pesisir Australia barat yang kering.'],'https://whc.unesco.org/en/list/1369/'),
  area('baa-atoll','Baa Atoll','Maldives',73.1,5.25,[72.7,4.9,73.5,5.7],
    ['Baa Atoll contains reefs and lagoons opening into the Indian Ocean.','Atol Baa memiliki terumbu dan laguna yang terbuka ke Samudra Hindia.'],'https://www.unesco.org/en/mab/baa-atoll')
];
