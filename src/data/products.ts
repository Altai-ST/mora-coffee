import type { ImageName } from './images'

export type Lang = 'ru' | 'en'
export type L = Record<Lang, string>

export type CategoryId = 'coffee' | 'brew' | 'tea' | 'desserts' | 'food'
export type Tag = 'seasonal' | 'decaf' | 'plant' | 'gf' | 'cold'
export type SizeId = 's' | 'm' | 'l'
export type MilkId = 'cow' | 'oat' | 'almond' | 'coconut' | 'lactosefree'
export type ExtraId = 'shot' | 'honey' | 'cardamom' | 'vanilla' | 'cream' | 'decafbean'

export interface Size { id: SizeId; ml: number; delta: number }

export interface Product {
  id: string
  category: CategoryId
  name: L
  short: L
  description: L
  notes?: L
  price: number
  sizes?: Size[]
  milk?: boolean
  extras?: ExtraId[]
  tags: Tag[]
  image: ImageName
  pairing: string[]
  popularity: number
  portion?: L
}

export const categories: { id: CategoryId; kanji: string; name: L; lead: L }[] = [
  {
    id: 'coffee',
    kanji: '珈琲',
    name: { ru: 'Кофе', en: 'Coffee' },
    lead: {
      ru: 'Эспрессо-смесь из Эфиопии и Колумбии, светло-средняя обжарка.',
      en: 'House espresso of Ethiopia and Colombia, light-medium roast.',
    },
  },
  {
    id: 'brew',
    kanji: '抽出',
    name: { ru: 'Альтернатива', en: 'Brew bar' },
    lead: {
      ru: 'Фильтр и холодное заваривание. Зерно меняем каждую неделю.',
      en: 'Filter and cold brew. The coffee changes every week.',
    },
  },
  {
    id: 'tea',
    kanji: '茶',
    name: { ru: 'Чай и матча', en: 'Tea & matcha' },
    lead: {
      ru: 'Японский чай из Удзи и Сидзуоки, матча церемониального сорта.',
      en: 'Japanese tea from Uji and Shizuoka, ceremonial-grade matcha.',
    },
  },
  {
    id: 'desserts',
    kanji: '菓子',
    name: { ru: 'Десерты', en: 'Pastry' },
    lead: {
      ru: 'Печём на месте с семи утра. Что не продали — отдаём в фудшеринг.',
      en: 'Baked here from 7 am. What we don’t sell goes to food sharing.',
    },
  },
  {
    id: 'food',
    kanji: '軽食',
    name: { ru: 'Сэндо', en: 'Sando' },
    lead: {
      ru: 'Японские сэндвичи на молочном хлебе сёкупан.',
      en: 'Japanese sandwiches on milk bread shokupan.',
    },
  },
]

const S = (s: number, m: number, l: number, dm = 40, dl = 80): Size[] => [
  { id: 's', ml: s, delta: 0 },
  { id: 'm', ml: m, delta: dm },
  { id: 'l', ml: l, delta: dl },
]

export const milks: { id: MilkId; name: L; delta: number; plant: boolean }[] = [
  { id: 'cow', name: { ru: 'Коровье 3,2%', en: 'Whole milk' }, delta: 0, plant: false },
  { id: 'lactosefree', name: { ru: 'Безлактозное', en: 'Lactose-free' }, delta: 30, plant: false },
  { id: 'oat', name: { ru: 'Овсяное', en: 'Oat' }, delta: 40, plant: true },
  { id: 'almond', name: { ru: 'Миндальное', en: 'Almond' }, delta: 50, plant: true },
  { id: 'coconut', name: { ru: 'Кокосовое', en: 'Coconut' }, delta: 50, plant: true },
]

export const extras: { id: ExtraId; name: L; delta: number }[] = [
  { id: 'shot', name: { ru: 'Дополнительный шот эспрессо', en: 'Extra espresso shot' }, delta: 60 },
  { id: 'decafbean', name: { ru: 'Зерно без кофеина', en: 'Decaf beans' }, delta: 30 },
  { id: 'honey', name: { ru: 'Иссык-кульский мёд', en: 'Issyk-Kul honey' }, delta: 50 },
  { id: 'cardamom', name: { ru: 'Кардамон', en: 'Cardamom' }, delta: 20 },
  { id: 'vanilla', name: { ru: 'Ванильный сироп, свой', en: 'House vanilla syrup' }, delta: 40 },
  { id: 'cream', name: { ru: 'Сливочная шапка', en: 'Cream top' }, delta: 50 },
]

const milkExtras: ExtraId[] = ['shot', 'decafbean', 'honey', 'cardamom', 'vanilla']

export const products: Product[] = [
  {
    id: 'espresso',
    category: 'coffee',
    name: { ru: 'Эспрессо', en: 'Espresso' },
    short: { ru: 'Двойной, 36 г в чашке', en: 'Double shot, 36 g in the cup' },
    description: {
      ru: 'Двойной эспрессо из нашей смеси «Ма»: плотное тело, вкус молочного шоколада и косточковых фруктов. Подаём со стаканом воды.',
      en: 'A double shot of our “Ma” blend: dense body, milk chocolate and stone fruit. Served with a glass of water.',
    },
    notes: { ru: 'молочный шоколад, черешня, жжёный сахар', en: 'milk chocolate, cherry, burnt sugar' },
    price: 150,
    extras: ['shot', 'decafbean'],
    tags: ['decaf'],
    image: 'espresso',
    pairing: ['castella', 'croissant'],
    popularity: 70,
  },
  {
    id: 'americano',
    category: 'coffee',
    name: { ru: 'Американо', en: 'Americano' },
    short: { ru: 'Эспрессо и горячая вода', en: 'Espresso and hot water' },
    description: {
      ru: 'Двойной эспрессо, долитый водой 92 °C. Чистая чашка, в которой слышно само зерно.',
      en: 'A double espresso topped with 92 °C water. A clean cup that lets the coffee speak.',
    },
    notes: { ru: 'какао, грецкий орех, изюм', en: 'cocoa, walnut, raisin' },
    price: 180,
    sizes: S(250, 350, 450, 30, 60),
    extras: ['shot', 'decafbean', 'honey'],
    tags: ['decaf', 'plant'],
    image: 'americano',
    pairing: ['cardamom-bun', 'katsu-sando'],
    popularity: 80,
  },
  {
    id: 'cappuccino',
    category: 'coffee',
    name: { ru: 'Капучино', en: 'Cappuccino' },
    short: { ru: 'Эспрессо и бархатная пена', en: 'Espresso with velvety foam' },
    description: {
      ru: 'Классическая пропорция: двойной эспрессо и молоко, взбитое до 60 °C. Плотная пена, которая держит рисунок до последнего глотка.',
      en: 'The classic ratio: a double shot and milk steamed to 60 °C. Dense foam that holds its pattern to the last sip.',
    },
    price: 240,
    sizes: S(250, 350, 450),
    milk: true,
    extras: milkExtras,
    tags: ['decaf', 'plant'],
    image: 'cappuccino',
    pairing: ['croissant', 'cheesecake'],
    popularity: 98,
  },
  {
    id: 'flat-white',
    category: 'coffee',
    name: { ru: 'Флэт уайт', en: 'Flat white' },
    short: { ru: 'Больше кофе, меньше молока', en: 'More coffee, less milk' },
    description: {
      ru: 'Двойной ристретто и тонкий слой микропены. Готовим на моносорте недели — сейчас это эфиопская Иргачеффе.',
      en: 'A double ristretto under a thin layer of microfoam. Made with the single origin of the week — now Ethiopia Yirgacheffe.',
    },
    notes: { ru: 'бергамот, абрикос, мёд', en: 'bergamot, apricot, honey' },
    price: 280,
    milk: true,
    extras: milkExtras,
    tags: ['decaf', 'plant'],
    image: 'flat-white',
    pairing: ['castella', 'teriyaki-sando'],
    popularity: 94,
  },
  {
    id: 'latte',
    category: 'coffee',
    name: { ru: 'Латте', en: 'Latte' },
    short: { ru: 'Мягкий, молочный, спокойный', en: 'Soft, milky, calm' },
    description: {
      ru: 'Эспрессо и много нежного молока. Хорошая основа для мёда, кардамона или нашего ванильного сиропа на стручках.',
      en: 'Espresso and plenty of silky milk. A good base for honey, cardamom or our vanilla-pod syrup.',
    },
    price: 260,
    sizes: S(300, 400, 500),
    milk: true,
    extras: milkExtras,
    tags: ['decaf', 'plant'],
    image: 'latte',
    pairing: ['cardamom-bun', 'roll-cake'],
    popularity: 92,
  },
  {
    id: 'raf',
    category: 'coffee',
    name: { ru: 'Раф', en: 'Raf' },
    short: { ru: 'Эспрессо, сливки и ваниль', en: 'Espresso, cream and vanilla' },
    description: {
      ru: 'Эспрессо, взбитый со сливками и ванильным сахаром до однородной кремовой текстуры. Десерт, который можно пить.',
      en: 'Espresso steamed together with cream and vanilla sugar into one smooth texture. A dessert you can drink.',
    },
    price: 300,
    sizes: S(250, 350, 450),
    milk: true,
    extras: ['shot', 'decafbean', 'honey', 'cardamom'],
    tags: ['decaf'],
    image: 'raf',
    pairing: ['croissant', 'castella'],
    popularity: 76,
  },
  {
    id: 'v60',
    category: 'brew',
    name: { ru: 'Пуровер V60', en: 'V60 pour-over' },
    short: { ru: 'Кения Ньери, ручной пролив', en: 'Kenya Nyeri, hand-poured' },
    description: {
      ru: 'Готовим вручную при вас: 15 г зерна, 250 мл воды, три минуты. Подаём в стеклянном графине, чтобы вкус раскрывался по мере остывания.',
      en: 'Brewed by hand in front of you: 15 g of coffee, 250 ml of water, three minutes. Served in a glass carafe so it opens up as it cools.',
    },
    notes: { ru: 'чёрная смородина, грейпфрут, тростниковый сахар', en: 'blackcurrant, grapefruit, cane sugar' },
    price: 350,
    extras: ['honey'],
    tags: ['plant', 'decaf'],
    image: 'v60',
    pairing: ['castella', 'cheesecake'],
    popularity: 85,
  },
  {
    id: 'cold-brew',
    category: 'brew',
    name: { ru: 'Колд брю', en: 'Cold brew' },
    short: { ru: '18 часов холодной экстракции', en: '18 hours of cold extraction' },
    description: {
      ru: 'Зерно Колумбии Уила настаиваем в холодной воде 18 часов. Получается мягкий, почти без горечи кофе со вкусом тёмного шоколада.',
      en: 'Colombia Huila steeped in cold water for 18 hours. Smooth, almost no bitterness, with a dark chocolate finish.',
    },
    notes: { ru: 'тёмный шоколад, финик, апельсиновая цедра', en: 'dark chocolate, date, orange zest' },
    price: 260,
    sizes: S(300, 400, 500),
    extras: ['honey', 'vanilla', 'cream'],
    tags: ['cold', 'plant'],
    image: 'cold-brew',
    pairing: ['katsu-sando', 'cardamom-bun'],
    popularity: 66,
  },
  {
    id: 'iced-latte',
    category: 'brew',
    name: { ru: 'Айс-латте', en: 'Iced latte' },
    short: { ru: 'Эспрессо, холодное молоко, лёд', en: 'Espresso, cold milk, ice' },
    description: {
      ru: 'Двойной эспрессо поверх холодного молока и прозрачного льда, который мы морозим сами из фильтрованной воды.',
      en: 'A double espresso over cold milk and clear ice we freeze ourselves from filtered water.',
    },
    price: 280,
    sizes: S(300, 400, 500),
    milk: true,
    extras: milkExtras,
    tags: ['cold', 'plant', 'decaf'],
    image: 'iced-latte',
    pairing: ['roll-cake', 'teriyaki-sando'],
    popularity: 72,
  },
  {
    id: 'matcha-latte',
    category: 'tea',
    name: { ru: 'Матча латте', en: 'Matcha latte' },
    short: { ru: 'Церемониальная матча из Удзи', en: 'Ceremonial matcha from Uji' },
    description: {
      ru: 'Взбиваем матчу бамбуковым венчиком часэн и соединяем с молоком. Свежая, травянистая, с долгим сладким послевкусием.',
      en: 'Whisked with a bamboo chasen, then poured into steamed milk. Fresh, grassy, with a long sweet finish.',
    },
    notes: { ru: 'молодая трава, кешью, сливки', en: 'young grass, cashew, cream' },
    price: 320,
    sizes: S(250, 350, 450),
    milk: true,
    extras: ['honey', 'vanilla'],
    tags: ['plant'],
    image: 'matcha-latte',
    pairing: ['castella', 'roll-cake'],
    popularity: 88,
  },
  {
    id: 'iced-matcha',
    category: 'tea',
    name: { ru: 'Айс-матча', en: 'Iced matcha' },
    short: { ru: 'Матча поверх холодного молока', en: 'Matcha over cold milk' },
    description: {
      ru: 'Два слоя: холодное молоко и густая матча сверху. Перемешайте перед первым глотком — или пейте слоями.',
      en: 'Two layers: cold milk below, thick matcha on top. Stir before the first sip — or drink it layer by layer.',
    },
    price: 340,
    sizes: S(300, 400, 500),
    milk: true,
    extras: ['honey', 'vanilla'],
    tags: ['cold', 'plant'],
    image: 'iced-matcha',
    pairing: ['teriyaki-sando', 'cheesecake'],
    popularity: 64,
  },
  {
    id: 'hojicha',
    category: 'tea',
    name: { ru: 'Ходзича', en: 'Hojicha' },
    short: { ru: 'Обжаренный зелёный чай, чайник', en: 'Roasted green tea, a pot' },
    description: {
      ru: 'Зелёный чай, обжаренный на углях. Почти без кофеина, с ароматом карамели и древесного дыма. Подаём чайником на двоих.',
      en: 'Green tea roasted over charcoal. Nearly caffeine-free, with notes of caramel and wood smoke. A pot for two.',
    },
    notes: { ru: 'карамель, жареный орех, дым', en: 'caramel, roasted nut, smoke' },
    price: 260,
    tags: ['decaf', 'plant', 'gf'],
    image: 'hojicha',
    pairing: ['castella', 'roll-cake'],
    popularity: 52,
    portion: { ru: '500 мл', en: '500 ml' },
  },
  {
    id: 'sencha',
    category: 'tea',
    name: { ru: 'Сенча', en: 'Sencha' },
    short: { ru: 'Зелёный чай из Сидзуоки', en: 'Green tea from Shizuoka' },
    description: {
      ru: 'Завариваем при 70 °C, чтобы сохранить сладость и умами. Можно долить чайник горячей водой ещё дважды.',
      en: 'Steeped at 70 °C to keep its sweetness and umami. We’ll refill the pot with hot water twice more.',
    },
    notes: { ru: 'шпинат, морской бриз, дыня', en: 'spinach, sea breeze, melon' },
    price: 260,
    tags: ['plant', 'gf'],
    image: 'sencha',
    pairing: ['castella', 'croissant'],
    popularity: 40,
    portion: { ru: '500 мл', en: '500 ml' },
  },
  {
    id: 'seabuckthorn',
    category: 'tea',
    name: { ru: 'Облепиха и юдзу', en: 'Sea buckthorn & yuzu' },
    short: { ru: 'Иссык-кульская облепиха, юдзу, сенча', en: 'Issyk-Kul sea buckthorn, yuzu, sencha' },
    description: {
      ru: 'Облепиху с берегов Иссык-Куля перетираем с мёдом, добавляем сок юдзу и заливаем сенчей. Согревает и бодрит без кофеина.',
      en: 'Sea buckthorn from the shores of Issyk-Kul crushed with honey, a splash of yuzu, topped with sencha. Warming and bright without caffeine.',
    },
    notes: { ru: 'облепиха, цитрус, мёд', en: 'sea buckthorn, citrus, honey' },
    price: 320,
    sizes: S(300, 400, 500),
    extras: ['honey'],
    tags: ['seasonal', 'decaf', 'plant', 'gf'],
    image: 'seabuckthorn',
    pairing: ['cardamom-bun', 'castella'],
    popularity: 90,
  },
  {
    id: 'honey-raf',
    category: 'coffee',
    name: { ru: 'Раф с мёдом и кардамоном', en: 'Honey cardamom raf' },
    short: { ru: 'Белый мёд из Таласа, свежемолотый кардамон', en: 'Talas white honey, fresh cardamom' },
    description: {
      ru: 'Наш зимний раф: сливки, эспрессо, белый горный мёд из Таласской долины и кардамон, который мелем перед каждой порцией.',
      en: 'Our winter raf: cream, espresso, white mountain honey from the Talas valley and cardamom ground for every cup.',
    },
    price: 340,
    sizes: S(250, 350, 450),
    milk: true,
    extras: ['shot', 'decafbean'],
    tags: ['seasonal', 'decaf'],
    image: 'honey-raf',
    pairing: ['cardamom-bun', 'croissant'],
    popularity: 86,
  },
  {
    id: 'matcha-hojicha',
    category: 'tea',
    name: { ru: 'Матча с ходзича-кремом', en: 'Matcha with hojicha cream' },
    short: { ru: 'Два японских чая в одном стакане', en: 'Two Japanese teas in one glass' },
    description: {
      ru: 'Матча на овсяном молоке под шапкой из взбитых сливок с ходзичей. Сверху — щепотка обжаренного чая.',
      en: 'Matcha with oat milk under a cap of hojicha whipped cream, finished with a pinch of roasted tea.',
    },
    price: 360,
    sizes: S(300, 400, 500),
    milk: true,
    extras: ['honey'],
    tags: ['seasonal', 'gf'],
    image: 'matcha-hojicha',
    pairing: ['castella', 'roll-cake'],
    popularity: 74,
  },
  {
    id: 'cheesecake',
    category: 'desserts',
    name: { ru: 'Баскский чизкейк', en: 'Basque cheesecake' },
    short: { ru: 'Карамельная корочка, жидкий центр', en: 'Caramelised top, molten centre' },
    description: {
      ru: 'Печём при 230 °C, чтобы верх стал почти чёрным, а середина оставалась кремовой. Без муки.',
      en: 'Baked at 230 °C until the top is nearly black and the centre stays creamy. Flourless.',
    },
    price: 320,
    tags: ['gf'],
    image: 'cheesecake',
    pairing: ['v60', 'americano'],
    popularity: 89,
    portion: { ru: '140 г', en: '140 g' },
  },
  {
    id: 'castella',
    category: 'desserts',
    name: { ru: 'Кастелла с мёдом', en: 'Honey castella' },
    short: { ru: 'Японский бисквит из Нагасаки', en: 'Nagasaki-style sponge cake' },
    description: {
      ru: 'Влажный бисквит на яйцах, мёде и сахаре дзарамэ. Его не нужно запивать — он сам как глоток сладкого чая.',
      en: 'A moist sponge of eggs, honey and zarame sugar. It barely needs a drink — it tastes like a sip of sweet tea.',
    },
    price: 260,
    tags: [],
    image: 'castella',
    pairing: ['matcha-latte', 'hojicha'],
    popularity: 78,
    portion: { ru: '90 г', en: '90 g' },
  },
  {
    id: 'croissant',
    category: 'desserts',
    name: { ru: 'Круассан', en: 'Croissant' },
    short: { ru: '27 слоёв, французское масло', en: '27 layers, French butter' },
    description: {
      ru: 'Ламинируем тесто три дня. Хрустит снаружи, тянется внутри. Лучше всего с капучино в первые часы после выпечки.',
      en: 'The dough is laminated over three days. Crisp outside, stretchy inside. Best with a cappuccino in the first hours after baking.',
    },
    price: 190,
    tags: [],
    image: 'croissant',
    pairing: ['cappuccino', 'raf'],
    popularity: 84,
    portion: { ru: '75 г', en: '75 g' },
  },
  {
    id: 'cardamom-bun',
    category: 'desserts',
    name: { ru: 'Булочка с кардамоном', en: 'Cardamom bun' },
    short: { ru: 'Сдобное тесто, кардамон, корица', en: 'Brioche dough, cardamom, cinnamon' },
    description: {
      ru: 'Скрученная вручную булочка с маслом, кардамоном и корицей, сверху — сахарная глазурь на сливках.',
      en: 'A hand-twisted bun with butter, cardamom and cinnamon, finished with a cream-sugar glaze.',
    },
    price: 210,
    tags: [],
    image: 'cardamom-bun',
    pairing: ['latte', 'honey-raf'],
    popularity: 80,
    portion: { ru: '110 г', en: '110 g' },
  },
  {
    id: 'roll-cake',
    category: 'desserts',
    name: { ru: 'Ролл-кейк с ходзичей', en: 'Hojicha roll cake' },
    short: { ru: 'Шоколадный бисквит, крем с ходзичей', en: 'Chocolate sponge, hojicha cream' },
    description: {
      ru: 'Тонкий шоколадный бисквит, свёрнутый с лёгким кремом на обжаренном чае. Не приторный.',
      en: 'A thin chocolate sponge rolled with light roasted-tea cream. Not too sweet.',
    },
    price: 290,
    tags: [],
    image: 'roll-cake',
    pairing: ['matcha-latte', 'flat-white'],
    popularity: 60,
    portion: { ru: '120 г', en: '120 g' },
  },
  {
    id: 'katsu-sando',
    category: 'food',
    name: { ru: 'Кацу-сэндо', en: 'Katsu sando' },
    short: { ru: 'Свинина в панко, капуста, соус тонкацу', en: 'Panko pork, cabbage, tonkatsu sauce' },
    description: {
      ru: 'Хрустящая котлета в панко, тонко нашинкованная капуста и сладковатый соус тонкацу между ломтиками молочного хлеба.',
      en: 'A crisp panko cutlet, finely shredded cabbage and sweet tonkatsu sauce between slices of milk bread.',
    },
    price: 490,
    tags: [],
    image: 'katsu-sando',
    pairing: ['americano', 'cold-brew'],
    popularity: 77,
    portion: { ru: '260 г', en: '260 g' },
  },
  {
    id: 'teriyaki-sando',
    category: 'food',
    name: { ru: 'Сэндо с курицей терияки', en: 'Chicken teriyaki sando' },
    short: { ru: 'Курица, терияки, маринованный огурец', en: 'Chicken, teriyaki, pickled cucumber' },
    description: {
      ru: 'Запечённое куриное бедро в глазури терияки, маринованный огурец, кунжутный майонез и шисо.',
      en: 'Roasted chicken thigh in teriyaki glaze, pickled cucumber, sesame mayo and shiso.',
    },
    price: 450,
    tags: [],
    image: 'teriyaki-sando',
    pairing: ['iced-matcha', 'flat-white'],
    popularity: 62,
    portion: { ru: '240 г', en: '240 g' },
  },
]

export const productById = new Map(products.map((p) => [p.id, p]))
export const seasonal = products.filter((p) => p.tags.includes('seasonal'))
export const isDrink = (p: Product) => p.category === 'coffee' || p.category === 'brew' || p.category === 'tea'
