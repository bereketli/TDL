import { projectImage, type Language } from '@/lib/content';
import { Media } from './Media';

const headings = {
  en: ['Our Products', 'View photos of'],
  am: ['ምርቶቻችን', 'ይመልከቱ'],
  om: ['Oomishaalee keenya', 'Ilaali'],
};

const introductions = {
  en: {
    title: 'A different facade',
    accent: 'at every hour.',
    body: 'In the morning, a folded edge draws a fine line of shadow. By afternoon, that line stretches across the panel. Explore how each design changes as the sun moves.',
  },
  am: {
    title: 'የሕንፃው ገጽታ',
    accent: 'በየሰዓቱ ይለዋወጣል።',
    body: 'ጠዋት ላይ የታጠፈው ጠርዝ ቀጭን ጥላ ይፈጥራል። ከሰዓት በኋላ ጥላው በፓነሉ ላይ ይዘረጋል። ፀሐይ ስትንቀሳቀስ የእያንዳንዱ ንድፍ ገጽታ እንዴት እንደሚለወጥ ይመልከቱ።',
  },
  om: {
    title: 'Fuulli gamoo',
    accent: 'saʼaatii hunda ni jijjiirama.',
    body: 'Ganama qarri dachaafame sarara gaaddidduu haphii uuma. Waaree booda sararri sun paanaalii irra diriira. Akkuma aduun sochootuun saxaxni tokkoon tokkoon isaa akkamitti akka jijjiiramu ilaalaa.',
  },
};

const products = [
  {
    photos: ['mesob-folded-panels', 'mesob-screen-from-below', 'mesob-front-elevation'],
    en: ['3D Panel', 'Crisp folds give each panel depth. As the sun moves, the shadows trace a changing pattern across the wall.'],
    am: ['ባለ ሦስት ልኬት ፓነል', 'የታጠፉ የብረት ገጾች ጥልቀት ይፈጥራሉ። ፀሐይ ስትንቀሳቀስ የጥላው ቅርጽ ይለዋወጣል።'],
    om: ['Paanaalii 3D', 'Dachaawwan sibiilaa gadi fageenya uumu. Yeroo aduun sochootu fakkiin gaaddidduu dallaa irratti jijjiirama.'],
  },
  {
    photos: ['mesob-left-after-installation', 'mesob-cladding-elevation', 'signage'],
    en: ['Solid Panel', 'Flat metal panels meet along precise joints. Panel size and finish set the scale of the facade.'],
    am: ['ጠጣር ፓነል', 'ጠፍጣፋ የብረት ፓነሎች በትክክል ይገጣጠማሉ። የፓነሎቹ መጠንና አጨራረስ የሕንፃውን ገጽታ ይወስናሉ።'],
    om: ['Paanaalii Jajjabaa', 'Paanaalonni sibiilaa diriiraan sirriitti walitti makamu. Hammaa fi halluun isaanii bifa gamoo murteessu.'],
  },
  {
    photos: ['fuyat-banner-restored', 'fuyat-street-after-installation'],
    en: ['Kinetic Facade', 'Small moving elements respond to the breeze, sending ripples of reflected light across the building.'],
    am: ['ተንቀሳቃሽ የሕንፃ ገጽ', 'ትናንሽ ክፍሎች በነፋስ ሲንቀሳቀሱ በሕንፃው ገጽ ላይ ማዕበል የሚመስል የብርሃን ነጸብራቅ ይፈጥራሉ።'],
    om: ['Fuula Gamoo Socho’u', 'Kutaaleen xixiqqoon qilleensaan socho’anii calaqqee ifaa akka dambalii fuula gamoo irra tamsaasu.'],
  },
  {
    photos: ['hillside-canopy-lighting', 'hillside-detail', 'hillside-entrance-evening'],
    en: ['Parametric', 'A geometric pattern adapts to the building. Varying the size and spacing of openings shapes the light that passes through.'],
    am: ['ፓራሜትሪክ', 'የጂኦሜትሪ ንድፉ ከሕንፃው ቅርጽ ጋር ይጣጣማል። የቀዳዳዎቹ መጠንና ርቀት የሚያልፈውን ብርሃን ይቆጣጠራሉ።'],
    om: ['Paaraameetirikii', 'Saxaxni ji’oomeetirii bifa gamootiin wal sima. Hammaa fi fageenya qaawwaalee jijjiiruun ifa darbu to’achuun ni danda’ama.'],
  },
  {
    photos: ['olkai-perforated-corner', 'olkai-gold-frontage', 'olkai-walkway'],
    en: ['Coin Facade', 'Rows of metal discs catch the light at different angles. Up close, each disc stands out. From a distance, they form a single shimmering surface.'],
    am: ['የሳንቲም ቅርጽ ያለው የሕንፃ ገጽ', 'ክብ የብረት ክፍሎች ብርሃንን በተለያየ አቅጣጫ ያንጸባርቃሉ። ከርቀት ሲታዩ አንድ የሚያብረቀርቅ ገጽ ይፈጥራሉ።'],
    om: ['Fuula Gamoo Saantimaa', 'Geengoowwan sibiilaa ifa kallattii adda addaatti calaqqisiisu. Fagootti akka fuula tokkootti calaqqisu.'],
  },
];

export function Products({ language, onOpen }: {
  language: Language;
  onOpen: (title: string, photos: string[], index: number) => void;
}) {
  const [heading, viewPhotos] = headings[language];
  const intro = introductions[language];
  return <section className="products section-pad" aria-labelledby="products-heading">
    <div className="product-intro">
      <span className="eyebrow" id="products-heading">{heading}</span>
      <h2>{intro.title} <em>{intro.accent}</em></h2>
      <p>{intro.body}</p>
    </div>
    <div className="product-grid">
      {products.map((product, index) => {
        const [name, description] = product[language];
        const photos = product.photos.map(projectImage);
        return <article key={product.photos[0]}>
          <button type="button" aria-haspopup="dialog" aria-label={viewPhotos + ' ' + name}
            onClick={() => onOpen(name, photos, 0)}>
            <Media src={photos[0]} alt="" sizes="(max-width: 720px) 90vw, (max-width: 1000px) 43vw, 28vw" />
          </button>
          <span aria-hidden="true">0{index + 1}</span>
          <h3>{name}</h3>
          <p>{description}</p>
        </article>;
      })}
    </div>
  </section>;
}
