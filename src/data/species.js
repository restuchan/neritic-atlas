import { fieldSpecies } from './field-species.js';

export const species = [
  { id:'staghorn', name:['Staghorn coral','Karang tanduk rusa'], scientific:'Acropora cervicornis', group:'corals', model:0,
    habitat:['Shallow Caribbean reefs','Terumbu dangkal Karibia'],
    note:['Slender branches can form dense thickets that provide shelter for reef animals.','Cabang ramping dapat membentuk rumpun rapat yang menjadi tempat berlindung hewan karang.'],
    source:'https://www.fisheries.noaa.gov/species/staghorn-coral', regions:['caribbean'] },
  { id:'elkhorn', name:['Elkhorn coral','Karang tanduk elk'], scientific:'Acropora palmata', group:'corals', model:1,
    habitat:['Shallow, wave-exposed reefs','Terumbu dangkal yang terpapar ombak'],
    note:['Broad, flattened branches create complex habitat on shallow Caribbean reefs.','Cabang lebar dan pipih membentuk habitat kompleks di terumbu dangkal Karibia.'],
    source:'https://www.fisheries.noaa.gov/species/elkhorn-coral', regions:['caribbean'] },
  { id:'brain', name:['Grooved brain coral','Karang otak beralur'], scientific:'Diploria labyrinthiformis', group:'corals', model:2,
    habitat:['Caribbean reef slopes','Lereng terumbu Karibia'],
    note:['Rounded colonies have winding ridges and deep, connected valleys.','Koloni membulat memiliki punggung berkelok dan lembah dalam yang saling terhubung.'],
    source:'https://www.floridamuseum.ufl.edu/southflorida/habitats/corals/species-profiles/', regions:['caribbean'] },
  { id:'manta', name:['Giant manta ray','Pari manta raksasa'], scientific:'Mobula birostris', group:'fish',
    habitat:['Coastal and offshore waters','Perairan pesisir dan lepas pantai'],
    note:['A large, migratory filter feeder that consumes plankton in productive waters.','Ikan penyaring makanan berukuran besar yang bermigrasi dan memakan plankton di perairan produktif.'],
    source:'https://www.fisheries.noaa.gov/species/giant-manta-ray', regions:['galapagos'] },
  { id:'green-turtle', name:['Green sea turtle','Penyu hijau'], scientific:'Chelonia mydas', group:'reptiles',
    habitat:['Open ocean and coastal feeding grounds','Laut terbuka dan tempat makan di pesisir'],
    note:['Young turtles spend time in the open ocean before many move to coastal feeding grounds.','Penyu muda menghabiskan waktu di laut terbuka sebelum banyak di antaranya berpindah ke tempat makan di pesisir.'],
    source:'https://www.fisheries.noaa.gov/species/green-turtle', regions:['galapagos','wakatobi'] },
  { id:'dugong', name:['Dugong','Dugong'], scientific:'Dugong dugon', group:'mammals',
    habitat:['Shallow seagrass meadows','Padang lamun dangkal'],
    note:['This marine mammal grazes on seagrass in shallow Indian and western Pacific waters.','Mamalia laut ini merumput di padang lamun perairan dangkal Samudra Hindia dan Pasifik barat.'],
    source:'https://www.worldwildlife.org/species/dugong/', regions:[] },
  { id:'marine-iguana', name:['Marine iguana','Iguana laut'], scientific:'Amblyrhynchus cristatus', group:'reptiles',
    habitat:['Rocky Galápagos shores','Pesisir berbatu Galápagos'],
    note:['Marine iguanas forage in the sea and rest along rocky shores in the Galápagos.','Iguana laut mencari makan di laut dan beristirahat di pesisir berbatu Galápagos.'],
    source:'https://www.galapagos.org/about_galapagos/biodiversity/', regions:['galapagos'] },
  { id:'clownfish', name:['Clown anemonefish','Ikan badut biasa'], scientific:'Amphiprion ocellaris', group:'fish',
    habitat:['Tropical Indo-Pacific reefs','Terumbu tropis Indo-Pasifik'],
    note:['A small reef fish associated with host sea anemones.','Ikan karang kecil yang hidup berasosiasi dengan anemon laut inangnya.'],
    source:'https://www.fishbase.se/summary/Amphiprion-ocellaris.html', regions:[] },
  ...fieldSpecies
];

export const groups = ['corals','fish','mammals','reptiles','invertebrates'];
