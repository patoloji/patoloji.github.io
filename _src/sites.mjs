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

// Present the other edition beside the featured atlas in each language.
const atlas = featured.find(project => project.image === 'atlas');
function course(path) {
  const [en, tr, primary, alternate] = publicSites.find(site => site[2] === path);
  return { name: [en, tr], href: [siteURL(primary), siteURL(alternate)] };
}

export const resources = [
  {
    title: ['Atlases &amp; notes', 'Atlaslar ve notlar'],
    icon: 'book-open',
    links: [
      { name: [...atlas.name].reverse(), href: [...atlas.href].reverse(), language: ['tr', 'en'] },
      { name: ['Patoloji Notları'], href: ['https://www.patolojinotlari.com/'], language: ['tr'] },
      { name: ['(Para) Pathology'], href: ['https://www.parapathology.com/'], language: ['en'] },
    ],
  },
  {
    title: ['Pathology informatics', 'Patoloji bilişimi'],
    icon: 'file-text',
    links: [
      { name: ['Pathology &amp; Informatics', 'Patoloji ve Bilişim'],
        href: ['https://www.serdarbalci.com/patoloji-ve-bilisim/'],
        detail: ['Course notes in Turkish', 'Ders notları'] },
      { name: ['PathologyLens Pro'], href: ['https://lens.patoloji.app/'] },
      { name: ['Atlas MCP'], href: ['https://github.com/patolojiatlasi/atlas-mcp'],
        detail: ['GitHub · patolojiatlasi/atlas-mcp'] },
    ],
  },
  {
    title: ['Workshops &amp; videos', 'Atölyeler ve videolar'],
    icon: 'graduation-cap',
    links: [
      course('ai-workshop/en/'),
      course('eyeballing/en/'),
      { name: ['Serdar Balcı on YouTube', 'Serdar Balcı YouTube kanalı'],
        href: ['https://www.youtube.com/@SERDARBALCIMD'], detail: ['@SERDARBALCIMD'] },
    ],
  },
];

export const more = [
  ['QuPath Atlas extension', 'QuPath Atlas eklentisi', 'https://www.serdarbalci.com/patolojiatlasi-QuPath/'],
  ['QuPath workshop extension', 'QuPath atölye eklentisi', 'https://github.com/sbalci/qupath-extension-workshop'],
  ['Histopathology research template', 'Histopatoloji araştırma şablonu', 'https://github.com/sbalci/histopathology-template'],
  ['Pathology lecture notes (Turkish)', 'Patoloji Ders Notları', 'https://www.serdarbalci.com/patoloji-ders-notlari/'],
  ['jsurvival', 'jsurvival', 'https://www.serdarbalci.com/jsurvival/'],
  ['jjstatsplot', 'jjstatsplot', 'https://www.serdarbalci.com/jjstatsplot/'],
  ['meddecide', 'meddecide', 'https://www.serdarbalci.com/meddecide/'],
  ['ClinicoPathDescriptives', 'ClinicoPathDescriptives', 'https://www.serdarbalci.com/ClinicoPathDescriptives/'],
  ['My R code for data analysis', 'Veri analizi için R kodlarım', 'https://github.com/sbalci/MyRCodesForDataAnalysis'],
  ['Bibliometrics', 'Bibliyometri', 'https://www.serdarbalci.com/bibliometrics/'],
];
