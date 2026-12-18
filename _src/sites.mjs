// Only include projects that visitors can open without signing in.
// Only link to the entry points. Never store user identities, login URLs or sign-in tokens here.
export const publicSites = [
  ['QuPath workshop', 'QuPath atölyesi', 'atolye/en/', 'atolye/',
    'Prepare for the workshop with sample slides and a first cell count.',
    'Örnek lamlarla ilk hücre sayımınızı yaparak atölyeye hazırlanın.'],
  ['AI for pathologists', 'Patologlar için yapay zekâ', 'ai-workshop/en/', 'yapayzeka/tr/',
    'Try nucleus segmentation and test how data leakage affects a model.',
    'Çekirdek bölütlemeyi deneyin ve veri sızıntısının modeli nasıl etkilediğini görün.'],
  ['Visual calibration', 'Göz kararı kalibrasyonu', 'eyeballing/en/', 'gozkarari/tr/',
    'Estimate cell counts and staining percentages, then compare with known values.',
    'Hücre sayısını ve boyanma yüzdesini tahmin edip gerçek değerlerle karşılaştırın.'],
  ['Neuropathology education', 'Nöropatoloji eğitimi', 'noro', null,
    'Explore teaching cases, virtual slides and course announcements in Turkish.',
    'Eğitim olgularını, dijital lamları ve kurs duyurularını inceleyin.'],
  ['Pathology Skills Collection', 'Patoloji becerileri koleksiyonu', 'pathologyskills', null,
    'Browse reusable Claude skills for pathology reporting and research.',
    'Patoloji raporları ve araştırmalar için hazırlanan Claude becerilerini inceleyin.'],
  ['Pathology Report Checker', 'Patoloji raporu denetleyicisi', 'reportskill', null,
    'Explore a Claude skill for reviewing the structure of surgical pathology reports.',
    'Cerrahi patoloji raporlarının yapısını incelemeye yönelik Claude becerisini keşfedin.'],
];

export function siteURL(path) {
  const [host, ...parts] = path.split('/');
  return `https://${host}.patoloji.dev/${parts.join('/')}`;
}

export const featured = [
  {
    name: ['Histopathology Atlas', 'Patoloji Atlası'],
    image: 'atlas',
    href: ['https://www.histopathologyatlas.com/', 'https://www.patolojiatlasi.com/'],
    copy: ['Examine whole slides in a virtual microscope and compare stains from the same case.',
      'Sanal mikroskopta tüm kesiti inceleyin ve aynı olgunun farklı boyalarını karşılaştırın.'],
  },
  {
    name: ['ClinicoPath', 'ClinicoPath'],
    image: 'clinicopath',
    href: ['https://www.serdarbalci.com/ClinicoPathJamoviModule/'],
    copy: ['Use R and jamovi to build clinical tables, plot survival curves and assess diagnostic accuracy.',
      'R ve jamovi ile klinik tablolar hazırlayın, sağkalım eğrileri çizin ve tanısal doğruluğu değerlendirin.'],
  },
  {
    name: ['QuPath Workshop', 'QuPath Atölyesi'],
    image: 'qupath',
    href: [siteURL('atolye/en/'), siteURL('atolye/')],
    copy: ['Set up QuPath, annotate tissue and count cells with guided exercises on digital slides.',
      'QuPath’i kurun, doku bölgelerini işaretleyin ve dijital lamlar üzerinde adım adım hücre sayımı yapın.'],
  },
];

// A single directory entry can have separate English and Turkish entry points.
function site(path) {
  const [en, tr, primary, alternate, text, ozet] = publicSites.find(item => item[2] === path);
  return { name: [en, tr], href: [primary, alternate].filter(Boolean).map(siteURL), detail: [text, ozet] };
}

function link(url, name, en, tr) {
  return { name: Array.isArray(name) ? name : [name], href: [url], detail: [en, tr] };
}

export const resources = [
  {
    id: 'atlases', title: ['Atlases &amp; notes', 'Atlaslar ve notlar'], icon: 'book-open',
    links: [
      link('https://www.histopathologyatlas.com/', 'Histopathology Atlas',
        'Explore whole slides by organ in English.', 'İngilizce atlasta organlara göre dijital lamları inceleyin.'),
      link('https://www.patolojiatlasi.com/', 'Patoloji Atlası',
        'Read case notes and view slides in Turkish.', 'Türkçe olgu notlarını okuyun ve lamları inceleyin.'),
      link('https://www.patolojinotlari.com/', 'Patoloji Notları',
        'Turkish lectures and laboratory material.', 'Ders notları ve laboratuvar preparatları.'),
      link('https://www.parapathology.com/', '(Para) Pathology',
        'Notes on pathology and research methods.', 'Patoloji ve araştırma yöntemleri üzerine notlar.'),
      link('https://www.serdarbalci.com/patoloji-ders-notlari/', ['Pathology lectures', 'Patoloji Ders Notları'],
        'Pathology lecture notes in Turkish.', 'Konu başlıklarına göre patoloji dersleri.'),
    ],
  },
  {
    id: 'courses', title: ['Courses &amp; videos', 'Kurslar ve videolar'], icon: 'graduation-cap',
    links: [
      site('atolye/en/'), site('ai-workshop/en/'), site('eyeballing/en/'), site('noro'),
      link('https://www.youtube.com/channel/UCNETdP9kH4iOis3F4glLIMw', ['Pathology on YouTube', 'YouTube videoları'],
        'Watch QuPath demonstrations and jamovi tutorials.', 'QuPath ve jamovi uygulamalarını izleyin.'),
    ],
  },
  {
    id: 'statistics', title: ['Clinical statistics', 'Klinik istatistik'], icon: 'flask',
    links: [
      link('https://www.serdarbalci.com/ClinicoPathJamoviModule/', 'ClinicoPath',
        'Analyze clinical and pathology data in jamovi.', 'Klinik ve patoloji verilerini jamovi ile analiz edin.'),
      link('https://www.serdarbalci.com/jsurvival/', 'jsurvival',
        'Estimate survival and compare patient groups.', 'Sağkalımı tahmin edin ve hasta gruplarını karşılaştırın.'),
      link('https://www.serdarbalci.com/jjstatsplot/', 'jjstatsplot',
        'Plot data with statistical comparisons.', 'İstatistiksel karşılaştırmaları grafiklerle gösterin.'),
      link('https://www.serdarbalci.com/meddecide/', 'meddecide',
        'Assess diagnostic accuracy and agreement.', 'Tanısal doğruluğu ve gözlemciler arası uyumu değerlendirin.'),
      link('https://www.serdarbalci.com/ClinicoPathDescriptives/', 'ClinicoPathDescriptives',
        'Build summary tables for clinical studies.', 'Klinik çalışmalar için özet tablolar oluşturun.'),
    ],
  },
  {
    id: 'tools', title: ['Imaging tools', 'Görüntüleme araçları'], icon: 'microscope',
    links: [
      link('https://www.serdarbalci.com/patolojiatlasi-QuPath/', ['QuPath Atlas extension', 'QuPath Atlas eklentisi'],
        'Open teaching slides from the atlas in QuPath.', 'Atlastaki eğitim lamlarını QuPath’te açın.'),
      link('https://github.com/sbalci/qupath-extension-workshop', ['QuPath workshop extension', 'QuPath atölye eklentisi'],
        'Use workshop scripts from the QuPath menu.', 'Atölye betiklerini QuPath menüsünden çalıştırın.'),
      link('https://lens.patoloji.app/', 'PathologyLens Pro',
        'Open the web app for pathology images.', 'Patoloji görüntüleri için web uygulamasını açın.'),
      link('https://github.com/patolojiatlasi/atlas-mcp', 'Atlas MCP',
        'Search both atlases from an MCP client.', 'MCP istemcisinden iki atlasta da arama yapın.'),
    ],
  },
  {
    id: 'informatics', title: ['Pathology informatics', 'Patoloji bilişimi'], icon: 'file-text',
    links: [
      link('https://www.serdarbalci.com/patoloji-ve-bilisim/', ['Pathology &amp; informatics', 'Patoloji ve Bilişim'],
        'Course notes on digital tools in Turkish.', 'Dijital araçlar üzerine ders notları.'),
      site('pathologyskills'), site('reportskill'),
    ],
  },
  {
    id: 'research', title: ['Research methods', 'Araştırma yöntemleri'], icon: 'magnifying-glass',
    links: [
      link('https://github.com/sbalci/histopathology-template', ['Histopathology template', 'Histopatoloji şablonu'],
        'Start a histopathology research project.', 'Bir histopatoloji araştırma projesi başlatın.'),
      link('https://github.com/sbalci/MyRCodesForDataAnalysis', ['Data analysis in R', 'R ile veri analizi'],
        'Browse R scripts for working with data.', 'Veri analizi için R betiklerini inceleyin.'),
      link('https://www.serdarbalci.com/bibliometrics/', ['Bibliometrics', 'Bibliyometri'],
        'Analyze pathology publications using PubMed data.', 'Patoloji yayınlarını PubMed verileriyle inceleyin.'),
    ],
  },
];
