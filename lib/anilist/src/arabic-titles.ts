/**
 * AniList لا يفهم الأسماء المكتوبة بالعربي، فنحوّل الأشهر منها قبل البحث.
 * لإضافة أنمي: اكتب اسمه في AniList ثم الأسماء العربية المتداولة له.
 */
const TITLES: Record<string, string[]> = {
  'One Piece': ['ون بيس', 'وان بيس', 'ون بيز'],
  Naruto: ['ناروتو'],
  'Naruto Shippuden': ['ناروتو شيبودن', 'ناروتو شيبدون'],
  'Boruto: Naruto Next Generations': ['بوروتو'],
  'Shingeki no Kyojin': ['هجوم العمالقة', 'اتاك اون تايتن', 'القناص العملاق'],
  'Kimetsu no Yaiba': ['قاتل الشياطين', 'ديمون سلاير', 'كيميتسو نو يايبا'],
  'Jujutsu Kaisen': ['جوجوتسو كايسن', 'جوجيتسو كايسن', 'جوجوتسو'],
  'Hunter x Hunter': ['هنتر x هنتر', 'هنتر اكس هنتر', 'هانتر هانتر', 'هنتر هنتر', 'القناص'],
  'Death Note': ['ديث نوت', 'مذكرة الموت', 'مفكرة الموت'],
  'Fullmetal Alchemist: Brotherhood': ['الخيميائي الفولاذي', 'فول ميتال الكيميست', 'فول ميتال'],
  Bleach: ['بليتش'],
  'Dragon Ball': ['دراغون بول', 'دراجون بول', 'دراقون بول'],
  'Dragon Ball Z': ['دراغون بول زد', 'دراجون بول زد', 'دراقون بول زد'],
  'Dragon Ball Super': ['دراغون بول سوبر', 'دراجون بول سوبر', 'دراقون بول سوبر'],
  'Detective Conan': ['المحقق كونان', 'كونان'],
  'Boku no Hero Academia': ['اكاديميتي للابطال', 'ماي هيرو اكاديميا', 'بوكو نو هيرو', 'اكاديمية الابطال'],
  'One Punch Man': ['ون بنش مان', 'ون بانش مان', 'رجل اللكمة الواحدة'],
  'Tokyo Ghoul': ['طوكيو غول', 'طوكيو قول', 'غول طوكيو'],
  'Tokyo Revengers': ['طوكيو ريفنجرز', 'منتقمو طوكيو'],
  'Vinland Saga': ['فينلاند ساغا', 'فينلاند ساقا', 'ملحمة فينلاند'],
  'Code Geass: Hangyaku no Lelouch': ['كود غياس', 'كود جياس', 'كود قياس'],
  'Steins;Gate': ['ستاينز غيت', 'شتاينز غيت', 'ستاينز جيت', 'ستاينز قيت'],
  'Black Clover': ['بلاك كلوفر', 'البرسيم الاسود'],
  'Fairy Tail': ['فيري تيل', 'ذيل الجنية'],
  Haikyuu: ['هايكيو', 'هايكيوو'],
  'Kuroko no Basket': ['كوروكو', 'كرة سلة كوروكو', 'كوروكو نو باسكت'],
  'Slam Dunk': ['سلام دانك', 'سلام دنك'],
  'Captain Tsubasa': ['كابتن ماجد', 'الكابتن ماجد', 'كابتن تسوباسا'],
  'Blue Lock': ['بلو لوك', 'القفل الازرق'],
  'Chainsaw Man': ['رجل المنشار', 'تشينسو مان', 'شينسو مان'],
  'Spy x Family': ['سباي فاميلي', 'سباي اكس فاميلي', 'عائلة الجاسوس'],
  'Solo Leveling': ['سولو ليفلينق', 'سولو ليفلينج', 'سولو ليفلنج', 'سولو ليفلينغ'],
  'Sousou no Frieren': ['فريرن', 'فريرين'],
  'Oshi no Ko': ['اوشي نو كو'],
  'Sword Art Online': ['سورد ارت اونلاين', 'فن السيف اونلاين'],
  'Re:Zero': ['ري زيرو', 'ريزيرو'],
  'Kimi no Na wa.': ['اسمك', 'كيمي نو نا وا', 'يور نيم'],
  'Sen to Chihiro no Kamikakushi': ['المخطوفة', 'سبيريتد اواي', 'شيهيرو'],
  'Koe no Katachi': ['صوت صامت', 'شكل الصوت', 'كوي نو كاتاشي'],
  'Violet Evergarden': ['فيوليت ايفرغاردن', 'فايوليت ايفرجاردن', 'فيوليت'],
  'Neon Genesis Evangelion': ['ايفانجيليون', 'ايفانجليون'],
  'Cowboy Bebop': ['كاوبوي بيبوب'],
  Monster: ['مونستر', 'الوحش'],
  Berserk: ['بيرسيرك', 'بيرسرك'],
  Gintama: ['جينتاما', 'غينتاما', 'قينتاما'],
  "JoJo no Kimyou na Bouken": ['جوجو', 'مغامرات جوجو', 'مغامرات جوجو العجيبة'],
  'Mob Psycho 100': ['موب سايكو'],
  'Yakusoku no Neverland': ['نيفرلاند', 'ارض الاحلام الموعودة', 'ذا بروميسد نيفرلاند'],
  'Dr. Stone': ['دكتور ستون'],
  'The Seven Deadly Sins': ['الخطايا السبع', 'الخطايا السبع المميتة'],
  Overlord: ['اوفرلورد'],
  'Kaguya-sama: Love is War': ['كاغويا', 'كاجويا', 'كاقويا'],
  Pokemon: ['بوكيمون'],
  'Digimon Adventure': ['ديجيمون', 'ابطال الديجيتال'],
  'Yu-Gi-Oh! Duel Monsters': ['يوغي', 'يوغي يو', 'يوقي'],
  Beyblade: ['بي بليد', 'بيبليد'],
  'Great Teacher Onizuka': ['اونيزوكا', 'جي تي او'],
  'UFO Robo Grendizer': ['غرندايزر', 'جريندايزر', 'قريندايزر'],
  'Kaijuu 8-gou': ['كايجو', 'كايجو رقم 8'],
  Dandadan: ['داندادان', 'دان دا دان'],
  'Ore dake Level Up na Ken': ['انا وحدي ارتقي بالمستوى'],
};

export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const ALIASES = new Map<string, string>(
  Object.entries(TITLES).flatMap(([title, names]) =>
    names.map((name) => [normalizeArabic(name), title] as const),
  ),
);

/** يرجع الاسم المناسب للبحث في AniList، أو النص كما هو إذا لم نعرفه. */
export function resolveSearch(query: string): string {
  const trimmed = query.trim().replace(/\s+/g, ' ');
  if (!/[\u0600-\u06FF]/.test(trimmed)) return trimmed;

  const key = normalizeArabic(trimmed.replace(/^\s*(أنمي|انمي|أنيمي|انيمي)\s+/, ''));
  const exact = ALIASES.get(key);
  if (exact) return exact;
  if (key.length >= 3) {
    // كتابة غير مكتملة: "هجوم العم" ← "هجوم العمالقة"
    for (const [name, title] of ALIASES) if (name.startsWith(key)) return title;
  }
  return trimmed;
}
