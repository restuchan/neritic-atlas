// Short teaching notes for visible structures in the illustrative models.
const feature=(en,id,description,translation)=>({label:[en,id],text:[description,translation]});
const wings=()=>[
  feature('Pectoral fins','Sirip dada','Broad pectoral fins provide the main swimming motion.','Sirip dada yang lebar menghasilkan gerakan utama saat berenang.'),
  feature('Cephalic lobes','Lobus sefalik','The paired lobes help direct water toward the mouth during feeding.','Sepasang lobus membantu mengarahkan air ke mulut saat makan.'),
  feature('Tail','Ekor','A slender tail extends behind the body.','Ekor ramping memanjang di belakang tubuh.')
];
const turtle=()=>[
  feature('Carapace','Karapas','The upper shell covers the body. Its surface is divided into scutes.','Tempurung atas menutupi tubuh. Permukaannya terbagi menjadi sisik lempeng.'),
  feature('Foreflippers','Sirip depan','Long front flippers provide propulsion in the water.','Sirip depan yang panjang menggerakkan tubuh di air.'),
  feature('Head','Kepala','The head carries the eyes and a hard, beak-like mouth.','Kepala memiliki mata dan mulut keras menyerupai paruh.')
];
const fish=()=>[
  feature('Dorsal fin','Sirip punggung','The fin on the back helps stabilize the fish.','Sirip di punggung membantu menjaga kestabilan ikan.'),
  feature('Tail fin','Sirip ekor','The tail fin moves water to help propel the fish.','Sirip ekor menggerakkan air untuk membantu ikan melaju.'),
  feature('Pectoral fins','Sirip dada','Paired fins near the head help with steering.','Sepasang sirip dekat kepala membantu mengarahkan gerak.')
];
export const anatomy={
  manta:wings(), 'reef-manta':wings(), 'green-turtle':turtle(), hawksbill:turtle(),
  clownfish:fish(), 'humphead-wrasse':fish(),
  'whale-shark':[
    feature('Spotted skin','Kulit berbintik','The spots form a distinctive pattern across the back and sides.','Bintik membentuk pola khas di punggung dan sisi tubuh.'),
    feature('Broad head','Kepala lebar','The wide mouth allows the shark to take in water while filter feeding.','Mulut lebar memungkinkan hiu mengambil air saat menyaring makanan.'),
    feature('Tail fin','Sirip ekor','The tail fin supplies propulsion as the shark swims.','Sirip ekor memberi dorongan saat hiu berenang.')
  ],
  dugong:[
    feature('Tail flukes','Cuping ekor','The horizontal tail moves up and down during swimming.','Ekor mendatar bergerak naik turun ketika berenang.'),
    feature('Foreflippers','Sirip depan','The paired flippers help with steering and maneuvering.','Sepasang sirip membantu mengarahkan dan membelokkan tubuh.'),
    feature('Muzzle','Moncong','The broad, downturned muzzle is suited to grazing on seagrass.','Moncong lebar yang mengarah ke bawah sesuai untuk merumput di padang lamun.')
  ],
  'marine-iguana':[
    feature('Dorsal crest','Jambul punggung','A row of spines runs along the back.','Deretan duri memanjang di sepanjang punggung.'),
    feature('Tail','Ekor','The flattened tail helps propel the iguana in water.','Ekor pipih membantu iguana bergerak di air.'),
    feature('Claws','Cakar','Strong claws help grip rocky shores.','Cakar kuat membantu mencengkeram pesisir berbatu.')
  ],
  'giant-clam':[
    feature('Shell valves','Belahan cangkang','Two hard valves enclose the soft body.','Dua belahan cangkang keras melindungi tubuh lunak.'),
    feature('Mantle','Mantel','The exposed mantle contains symbiotic algae.','Mantel yang terbuka mengandung alga simbiotik.'),
    feature('Shell folds','Lipatan cangkang','The shell edge has pronounced folds.','Tepi cangkang memiliki lipatan yang menonjol.')
  ],
  'day-octopus':[
    feature('Mantle','Mantel','The rounded mantle contains much of the internal organs.','Mantel membulat menampung sebagian besar organ dalam.'),
    feature('Arms','Lengan','Eight flexible arms extend from the head.','Delapan lengan lentur memanjang dari kepala.'),
    feature('Suckers','Pengisap','Suckers on the arms help the octopus grip surfaces.','Pengisap pada lengan membantu gurita mencengkeram permukaan.')
  ],
  'blue-sea-star':[
    feature('Central disc','Cakram tengah','The arms join at the central disc.','Lengan bertemu pada cakram tengah.'),
    feature('Arms','Lengan','Five tapering arms extend outward in this illustration.','Lima lengan meruncing menjulur keluar pada ilustrasi ini.'),
    feature('Tube feet','Kaki tabung','Small tube feet on the underside help with movement.','Kaki tabung kecil di bagian bawah membantu pergerakan.')
  ],
  'mud-crab':[
    feature('Carapace','Karapas','The hard upper covering protects the body.','Penutup keras di bagian atas melindungi tubuh.'),
    feature('Claws','Capit','The front claws grasp and handle food.','Capit depan memegang dan menangani makanan.'),
    feature('Swimming legs','Kaki renang','The flattened rear legs help the crab swim.','Kaki belakang yang pipih membantu kepiting berenang.')
  ]
};
