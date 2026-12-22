import { extendedRegions } from './extended-regions.js';
import { museumRegions } from './museum-regions.js';
// These are broad editorial study areas, not legal boundaries.
export const regions = [
  {
    id:'raja-ampat', name:'Raja Ampat', country:'Indonesia', lon:130.6, lat:-0.5,
    bounds:[129,-2,132,1.5], habitat:['Coral reefs','Mangroves','Seagrass'],
    habitatId:['Terumbu karang','Mangrove','Lamun'],
    brief:['Limestone islands surround a mosaic of reefs, mangroves and seagrass meadows in eastern Indonesia. The region is a featured window into the Coral Triangle.',
      'Pulau-pulau kapur mengelilingi terumbu, mangrove, dan padang lamun di Indonesia timur. Wilayah ini menjadi salah satu sorotan Segitiga Karang.'],
    source:'https://www.unesco.org/en/mab/raja-ampat'
  },
  {
    id:'wakatobi', name:'Wakatobi', country:'Indonesia', lon:123.9, lat:-5.7,
    bounds:[122.8,-6.5,124.8,-4.8], habitat:['Coral reefs','Seagrass','Mangroves'],
    habitatId:['Terumbu karang','Lamun','Mangrove'],
    brief:['Southeast of Sulawesi, the Wakatobi archipelago brings together coral gardens, coastal mangroves and seagrass habitats.',
      'Di tenggara Sulawesi, Kepulauan Wakatobi memiliki taman karang, mangrove pesisir, dan habitat lamun.'],
    source:'https://www.unesco.org/en/mab/wakatobi'
  },
  {
    id:'great-barrier-reef', name:'Great Barrier Reef', country:'Australia', lon:147, lat:-18,
    bounds:[143,-24,154,-10], habitat:['Coral reefs','Seagrass','Coastal waters'],
    habitatId:['Terumbu karang','Lamun','Perairan pesisir'],
    brief:['Along the Queensland coast, an extensive reef system shelters diverse coral communities and reef fish.',
      'Di sepanjang pesisir Queensland, sistem terumbu yang luas menjadi habitat komunitas karang dan ikan karang.'],
    source:'https://whc.unesco.org/en/list/154/'
  },
  {
    id:'galapagos', name:'Galápagos', country:'Ecuador', lon:-90.5, lat:-0.5,
    bounds:[-93,-2, -89,2], habitat:['Rocky shores','Open ocean','Coastal waters'],
    habitatId:['Pesisir berbatu','Laut terbuka','Perairan pesisir'],
    brief:['Meeting ocean currents shape the waters around this volcanic archipelago, home to marine iguanas and diverse coastal life.',
      'Pertemuan arus laut membentuk perairan kepulauan vulkanik ini, habitat iguana laut dan beragam kehidupan pesisir.'],
    source:'https://www.galapagos.org/about_galapagos/biodiversity/'
  },
  {
    id:'caribbean', name:'Caribbean reefs', country:'Caribbean Sea', lon:-75, lat:18,
    bounds:[-90,10,-60,25], habitat:['Coral reefs','Coastal waters','Seagrass'],
    habitatId:['Terumbu karang','Perairan pesisir','Lamun'],
    brief:['Caribbean reefs include branching staghorn and elkhorn corals, which create complex shelter for reef life.',
      'Terumbu Karibia mencakup karang tanduk rusa dan tanduk elk yang membentuk tempat berlindung bagi biota terumbu.'],
    source:'https://www.fisheries.noaa.gov/species/staghorn-coral'
  },
  ...extendedRegions,
  ...museumRegions
];
