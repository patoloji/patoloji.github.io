// Only include projects that visitors can open without signing in.
// Only link to the entry points. Never store user identities, login URLs or sign-in tokens here.
export const publicSites = [
  ['QuPath workshop', 'QuPath atölyesi', 'atolye/en/', 'atolye/',
    'Install QuPath and try your first cell count on sample slides.',
    'QuPath’i kurun ve örnek lamlarda ilk hücre sayımınızı yapın.'],
  ['AI for pathologists', 'Patologlar için yapay zekâ', 'ai-workshop/en/', 'yapayzeka/tr/',
    'Train a model in your browser to classify slides or segment nuclei.',
    'Tarayıcıda lamları sınıflandıran veya çekirdekleri ayıran bir model eğitin.'],
  ['Visual calibration', 'Göz kararı kalibrasyonu', 'eyeballing/en/', 'gozkarari/tr/',
    'Estimate Ki-67 on simulated slides and check the actual percentage.',
    'Benzetim görüntülerinde Ki-67 oranını tahmin edip gerçek oranla karşılaştırın.'],
  ['Neuropathology education', 'Nöropatoloji eğitimi', 'noro', null,
    'Explore brain pathology cases and virtual slides in Turkish.',
    'Nöropatoloji olgularını ve dijital lamları inceleyin.'],
  ['Pathology Skills Collection', 'Patoloji becerileri koleksiyonu', 'pathologyskills', null,
    'Browse reusable Claude skills for pathology reporting and research.',
    'Patoloji raporları ve araştırmalar için hazırlanan Claude becerilerini inceleyin.'],
  ['Pathology Report Checker', 'Patoloji raporu denetleyicisi', 'reportskill', null,
    'Review the structure of surgical pathology reports with a Claude skill.',
    'Claude becerisiyle cerrahi patoloji raporlarının yapısını inceleyin.'],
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
function site(image, path) {
  const [en, tr, primary, alternate, text, ozet] = publicSites.find(item => item[2] === path);
  const lang = alternate ? 'both' : (path === 'noro' ? 'tr' : 'en');
  return { image, name: [en, tr], href: [primary, alternate].filter(Boolean).map(siteURL), detail: [text, ozet], lang };
}

function link(image, url, name, en, tr, lang = 'en') {
  return { image, name: Array.isArray(name) ? name : [name], href: [url], detail: [en, tr], lang };
}

export const resources = [
  {
    id: 'atlases', title: ['Atlases &amp; notes', 'Atlaslar ve notlar'], icon: 'book-open',
    links: [
      link('resources/histopathology-atlas', 'https://www.histopathologyatlas.com/', 'Histopathology Atlas',
        'Browse whole slides by organ and compare stains in the English atlas.',
        'İngilizce atlasta organlara göre lamları ve farklı boyaları inceleyin.'),
      link('resources/patoloji-atlasi', 'https://www.patolojiatlasi.com/', 'Patoloji Atlası',
        'Read Turkish case notes alongside slides you can pan and zoom.',
        'Olgu notlarını okuyun, dijital lamları büyüterek inceleyin.', 'tr'),
      link('resources/patoloji-notlari', 'https://www.patolojinotlari.com/', 'Patoloji Notları',
        'Find Turkish course notes and the slides used in lab sessions.',
        'Ders notlarına ve laboratuvarda kullanılan preparatlara ulaşın.', 'tr'),
      link('resources/parapathology', 'https://www.parapathology.com/', '(Para) Pathology',
        'Explore notes on pathology, research tools and reading lists.',
        'Patoloji notlarını, araştırma araçlarını ve okuma listelerini inceleyin.'),
      link('resources/lectures', 'https://www.serdarbalci.com/patoloji-ders-notlari/', ['Pathology lectures', 'Patoloji Ders Notları'],
        'Study inflammation and tumors with English and Turkish lecture notes.',
        'İnflamasyon ve tümörler üzerine Türkçe ve İngilizce ders notlarını okuyun.', 'both'),
    ],
  },
  {
    id: 'courses', title: ['Courses &amp; videos', 'Kurslar ve videolar'], icon: 'graduation-cap',
    links: [
      site('resources/qupath', 'atolye/en/'),
      site('resources/ai-workshop', 'ai-workshop/en/'),
      site('resources/calibration', 'eyeballing/en/'),
      site('resources/neuropathology', 'noro'),
      link('resources/videos', 'https://www.youtube.com/channel/UCNETdP9kH4iOis3F4glLIMw', ['Pathology on YouTube', 'YouTube videoları'],
        'Follow QuPath demonstrations and jamovi tutorials on video.',
        'QuPath ve jamovi uygulamalarını adım adım izleyin.', 'both'),
    ],
  },
  {
    id: 'statistics', title: ['Clinical statistics', 'Klinik istatistik'], icon: 'flask',
    links: [
      link('resources/clinicopath', 'https://www.serdarbalci.com/ClinicoPathJamoviModule/', 'ClinicoPath',
        'Analyze clinical data and pathology findings in jamovi.',
        'Klinik verileri ve patoloji bulgularını jamovi ile analiz edin.'),
      link('resources/jsurvival', 'https://www.serdarbalci.com/jsurvival/', 'jsurvival',
        'Plot Kaplan-Meier curves and compare survival across groups.',
        'Kaplan-Meier eğrileri çizin ve grupların sağkalımını karşılaştırın.'),
      link('resources/jjstatsplot', 'https://www.serdarbalci.com/jjstatsplot/', 'jjstatsplot',
        'Visualize group differences and correlations in jamovi.',
        'Grup farklarını ve korelasyonları jamovi ile görselleştirin.'),
      link('resources/meddecide', 'https://www.serdarbalci.com/meddecide/', 'meddecide',
        'Measure diagnostic accuracy and agreement between observers.',
        'Tanısal doğruluğu ve gözlemciler arası uyumu ölçün.'),
      link('resources/descriptives', 'https://www.serdarbalci.com/ClinicoPathDescriptives/', 'ClinicoPathDescriptives',
        'Summarize patient characteristics in tables by study group.',
        'Hasta özelliklerini çalışma gruplarına göre tablolarla özetleyin.'),
    ],
  },
  {
    id: 'tools', title: ['Imaging tools', 'Görüntüleme araçları'], icon: 'microscope',
    links: [
      link('resources/qupath-atlas', 'https://www.serdarbalci.com/patolojiatlasi-QuPath/', ['QuPath Atlas extension', 'QuPath Atlas eklentisi'],
        'Browse atlas slides in QuPath without downloading entire files.',
        'Lam dosyalarının tamamını indirmeden atlası QuPath’te inceleyin.'),
      link('resources/qupath-extension', 'https://github.com/sbalci/qupath-extension-workshop', ['QuPath workshop extension', 'QuPath atölye eklentisi'],
        'Count cells, measure Ki-67 and export results in QuPath.',
        'QuPath’te hücreleri sayın, Ki-67 oranını ölçün ve sonuçları dışa aktarın.'),
      link('resources/pathology-lens', 'https://lens.patoloji.app/', 'PathologyLens Pro',
        'Zoom in, take three photos in a burst or record video.',
        'Yakınlaştırın, art arda üç fotoğraf çekin veya video kaydedin.'),
      link('resources/atlas-mcp', 'https://github.com/patolojiatlasi/atlas-mcp', 'Atlas MCP',
        'Find slides by diagnosis, organ or stain in ChatGPT or Claude.',
        'ChatGPT veya Claude’da tanı, organ ya da boyaya göre lam arayın.'),
    ],
  },
  {
    id: 'informatics', title: ['Pathology informatics', 'Patoloji bilişimi'], icon: 'file-text',
    links: [
      link('resources/informatics', 'https://www.serdarbalci.com/patoloji-ve-bilisim/', ['Pathology &amp; informatics', 'Patoloji ve Bilişim'],
        'Read a Turkish introduction to digital pathology and AI.',
        'Dijital patoloji ve yapay zekâya giriş yazısını okuyun.', 'tr'),
      site('resources/skills', 'pathologyskills'),
      site('resources/report-checker', 'reportskill'),
    ],
  },
  {
    id: 'research', title: ['Research methods', 'Araştırma yöntemleri'], icon: 'magnifying-glass',
    links: [
      link('resources/template', 'https://github.com/sbalci/histopathology-template', ['Histopathology template', 'Histopatoloji şablonu'],
        'Adapt an R Markdown template for histopathology research.',
        'R Markdown şablonunu histopatoloji araştırmanıza uyarlayın.'),
      link('resources/r-analysis', 'https://github.com/sbalci/MyRCodesForDataAnalysis', ['Data analysis in R', 'R ile veri analizi'],
        'Explore reusable R scripts for analyzing research data.',
        'Araştırma verilerini analiz etmek için R betiklerini inceleyin.'),
      link('resources/bibliometrics', 'https://www.serdarbalci.com/bibliometrics/', ['Bibliometrics', 'Bibliyometri'],
        'Use PubMed data to study trends in pathology publications.',
        'PubMed verileriyle patoloji yayınlarındaki eğilimleri inceleyin.'),
    ],
  },
];
