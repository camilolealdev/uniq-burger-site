// All made-up menu data for Uniq Burger.

export const COMBOS = [
  {
    id: 'classic',
    wall: '#cf3524',
    ink: '#ffe9c4',
    accent: '#ffd23f',
    big: 'CLASSIC',
    name: 'The Classic',
    line: 'Beef, cheddar, pickles. No notes.',
    weight: 420,
    price: 34.9,
    addId: 'combo-classic',
    addName: 'The Classic Combo',
  },
  {
    id: 'crunch',
    wall: '#e3a81b',
    ink: '#2a1a08',
    accent: '#c9291b',
    big: 'CRUNCH',
    name: 'The Crunch',
    line: 'A whole bucket of loud.',
    weight: 680,
    price: 46.9,
    addId: 'combo-crunch',
    addName: 'The Crunch Bucket',
  },
  {
    id: 'double',
    wall: '#1f6b4a',
    ink: '#f4ecc8',
    accent: '#ffd23f',
    big: 'DOUBLE',
    name: 'The Double Smash',
    line: 'Two patties. Zero regrets.',
    weight: 560,
    price: 42.9,
    addId: 'combo-double',
    addName: 'The Double Smash Combo',
  },
  {
    id: 'fire',
    wall: '#1f4fa3',
    ink: '#ffe9c4',
    accent: '#ff7a2f',
    big: 'FIRE',
    name: 'The Firebird',
    line: 'Hot honey chicken. You were warned.',
    weight: 520,
    price: 39.9,
    addId: 'combo-fire',
    addName: 'The Firebird Combo',
  },
];

export const LAYERS = [
  { id: 'bun-bottom', name: 'Bottom bun', g: 60, price: 1.5, line: 'The foundation. It holds everything. Mostly.' },
  { id: 'sauce', name: 'House sauce', g: 20, price: 1.0, line: 'Eleven spices. Nine of them are ketchup.' },
  { id: 'lettuce', name: 'Lettuce', g: 15, price: 0.8, line: 'Here so nobody can call this a bad decision.' },
  { id: 'tomato', name: 'Tomato', g: 25, price: 0.9, line: 'A slice of health, doing its best.' },
  { id: 'onion', name: 'Red onion', g: 15, price: 0.8, line: 'For crunch. And for the people next to you.' },
  { id: 'cheddar', name: 'Cheddar', g: 30, price: 1.8, line: 'It melts. That is its whole job.' },
  { id: 'patty', name: 'Beef patty', g: 120, price: 4.5, line: 'Seared hard on the flattop. This is the point.' },
  { id: 'bacon', name: 'Smoked bacon', g: 35, price: 2.4, line: 'Smoke, salt, crunch. Repeat after me.' },
  { id: 'cheddar2', name: 'Second cheddar', g: 30, price: 1.8, line: 'Yes. Again. You are among friends.' },
  { id: 'pickles', name: 'Pickles', g: 10, price: 0.7, line: 'Tiny green brakes for all that fat.' },
  { id: 'bun-top', name: 'Sesame bun', g: 55, price: 1.5, line: 'The lid. Sealed and ready to be eaten.' },
];

export const BURGER_MAX_WEIGHT = LAYERS.reduce((s, l) => s + l.g, 0);

// Real food photos for the burger builder. w = width in stack units, h = how much
// each layer adds to the height of the pile, tilt = a small natural rotation.
export const INGREDIENTS = {
  'bun-bottom': { name: 'Bottom bun', img: '/img/ing/bun-bottom.webp', full: '/img/ing/full/bun-bottom.webp', g: 60, price: 1.5, w: 304, h: 123, line: 'The base. It holds everything. Mostly.' },
  sauce: { name: 'House sauce', img: '/img/ing/sauce.webp', full: '/img/ing/full/sauce.webp', g: 20, price: 1.0, w: 250, h: 16, line: 'Eleven spices. Nine of them are ketchup.' },
  lettuce: { name: 'Lettuce', img: '/img/ing/lettuce.webp', full: '/img/ing/full/lettuce.webp', g: 15, price: 0.8, w: 316, h: 38, tilt: -2, line: 'Here so nobody can call this a bad decision.' },
  onion: { name: 'Red onion', img: '/img/ing/onion.webp', full: '/img/ing/full/onion.webp', g: 15, price: 0.8, w: 246, h: 24, tilt: -3, line: 'For crunch. And for the people next to you.' },
  cheddar: { name: 'Cheddar', img: '/img/ing/cheddar.webp', full: '/img/ing/full/cheddar.webp', g: 30, price: 1.8, w: 274, h: 42, tilt: 1, line: 'It melts. That is its whole job.' },
  patty: { name: 'Beef patty', img: '/img/ing/patty.webp', full: '/img/ing/full/patty.webp', g: 120, price: 4.5, w: 292, h: 141, line: 'Seared hard on the flattop. This is the point.' },
  chicken: { name: 'Crispy chicken', img: '/img/ing/chicken.webp', full: '/img/ing/full/chicken.webp', g: 110, price: 4.5, w: 292, h: 132, line: 'Buttermilk, breaded, fried loud.' },
  mushroom: { name: 'Truffle mushrooms', img: '/img/ing/mushroom.webp', full: '/img/ing/full/mushroom.webp', g: 40, price: 2.5, w: 256, h: 46, tilt: 1, line: 'Earthy, buttery, a little fancy.' },
  pickles: { name: 'Pickles', img: '/img/ing/pickles.webp', full: '/img/ing/full/pickles.webp', g: 10, price: 0.7, w: 232, h: 24, tilt: 2, line: 'Tiny green brakes for all that fat.' },
  'bun-top': { name: 'Sesame bun lid', img: '/img/ing/bun-top.webp', full: '/img/ing/full/bun-top.webp', g: 55, price: 1.5, w: 312, h: 158, line: 'The lid. Sealed and ready to be eaten.' },
};

// The burger builder starts from one of the burgers on the menu.
// Each stack is the recipe printed on the menu, bottom layer to top layer.
// [ingredient id, name it shows in the layer list]
export const BURGER_BASES = [
  {
    id: 'classic',
    label: 'The Classic',
    sub: 'Beef · cheddar · pickles',
    img: '/img/food/b-classic.webp',
    stack: [
      ['sauce', 'House sauce'],
      ['cheddar', 'Cheddar'],
      ['patty', 'Beef patty'],
      ['pickles', 'Pickles'],
    ],
  },
  {
    id: 'double',
    label: 'Double Smash',
    sub: '2 patties · 2 cheddar · onion',
    img: '/img/food/b-double.webp',
    stack: [
      ['sauce', 'House sauce'],
      ['patty', 'Beef patty'],
      ['cheddar', 'Cheddar'],
      ['patty', 'Beef patty'],
      ['cheddar', 'Cheddar'],
      ['onion', 'Red onion'],
      ['pickles', 'Pickles'],
    ],
  },
  {
    id: 'fire',
    label: 'Firebird',
    sub: 'Chicken · hot honey · slaw',
    img: '/img/food/b-spicy.webp',
    stack: [
      ['sauce', 'Hot honey'],
      ['lettuce', 'Slaw'],
      ['chicken', 'Crispy chicken'],
      ['pickles', 'Pickles'],
    ],
  },
  {
    id: 'mush',
    label: 'Truffle Shroom',
    sub: 'Beef · mushrooms · swiss',
    img: '/img/food/b-mush.webp',
    stack: [
      ['sauce', 'Truffle mayo'],
      ['patty', 'Beef patty'],
      ['mushroom', 'Truffle mushrooms'],
      ['cheddar', 'Swiss cheese'],
    ],
  },
  {
    id: 'crunch',
    label: 'Crunch Burger',
    sub: 'Chicken · slaw · ranch',
    img: '/img/food/b-chicken.webp',
    stack: [
      ['sauce', 'Ranch'],
      ['lettuce', 'Slaw'],
      ['chicken', 'Crispy chicken'],
    ],
  },
];

// Extra ingredients: only ones used by the burgers on the menu.
export const BURGER_EXTRAS = [
  { id: 'patty', label: 'Beef patty', short: 'Beef Patty', sub: '+$4.50 · 120 g' },
  { id: 'chicken', label: 'Chicken fillet', short: 'Chicken Fillet', sub: '+$4.50 · 110 g' },
  { id: 'cheddar', label: 'Cheddar', short: 'Cheddar', sub: '+$1.80 · 30 g' },
  { id: 'mushroom', label: 'Mushrooms', short: 'Mushrooms', sub: '+$2.50 · 40 g' },
  { id: 'onion', label: 'Red onion', short: 'Red Onion', sub: '+$0.80 · 15 g' },
  { id: 'pickles', label: 'Pickles', short: 'Pickles', sub: '+$0.70 · 10 g' },
];

const EXTRA_ORDER = BURGER_EXTRAS.map((e) => e.id);

// Builds the layer list from the chosen menu burger plus extra ingredients, bottom to top.
// Bun base goes first, bun lid goes last.
export function buildBurgerLayers({ base = 'classic', extras = [] } = {}) {
  const chosen = BURGER_BASES.find((b) => b.id === base) || BURGER_BASES[0];
  const stack = [
    ['bun-bottom'],
    ...chosen.stack,
    ...EXTRA_ORDER.filter((e) => extras.includes(e)).map((e) => [e]),
    ['bun-top'],
  ];
  const seen = {};
  const layers = stack.map(([id, name]) => {
    const k = (seen[id] = (seen[id] || 0) + 1);
    return { ...INGREDIENTS[id], name: name || INGREDIENTS[id].name, id, key: `${id}:${k}` };
  });
  const added = BURGER_EXTRAS.filter((e) => extras.includes(e.id)).map((e) => e.short);
  return {
    layers,
    name: chosen.label + added.map((n) => ' + ' + n).join(''),
    price: layers.reduce((s, l) => s + l.price, 0),
    weight: layers.reduce((s, l) => s + l.g, 0),
    base: chosen.id,
  };
}

export const MENU = [
  {
    id: 'burgers',
    title: 'Burgers',
    kicker: 'Chapter One',
    items: [
      { id: 'm-classic', name: 'The Classic', desc: 'Beef, cheddar, pickles, house sauce.', price: 34.9, g: 420, thumb: 'b-classic' },
      { id: 'm-double', name: 'Double Smash', desc: 'Two seared patties, double cheddar, onion.', price: 42.9, g: 560, thumb: 'b-double' },
      { id: 'm-fire', name: 'Firebird', desc: 'Crispy chicken, hot honey, slaw, pickles.', price: 38.9, g: 500, thumb: 'b-spicy' },
      { id: 'm-mush', name: 'Truffle Shroom', desc: 'Beef, roasted mushrooms, truffle mayo, swiss.', price: 41.9, g: 510, thumb: 'b-mush' },
    ],
  },
  {
    id: 'chicken',
    title: 'Chicken',
    kicker: 'Chapter Two',
    items: [
      { id: 'm-crunch', name: 'Crunch Burger', desc: 'Buttermilk fried chicken, slaw, ranch.', price: 33.9, g: 450, thumb: 'b-chicken' },
      { id: 'm-wings', name: 'Hot Wings · 8 pc', desc: 'Sticky, spicy, with blue cheese dip.', price: 36.9, g: 480, thumb: 'wings' },
      { id: 'm-nuggets', name: 'Nuggets · 10 pc', desc: 'Golden, crunchy, dangerously easy.', price: 27.9, g: 320, thumb: 'nuggets' },
      { id: 'm-tenders', name: 'Tender Box', desc: 'Crispy tenders, fries, two dips.', price: 38.9, g: 590, thumb: 'wings' },
    ],
  },
  {
    id: 'fries',
    title: 'Fries & Sides',
    kicker: 'Chapter Three',
    items: [
      { id: 'm-fries', name: 'Skin-on Fries', desc: 'Twice cooked, sea salt, skin left on.', price: 12.9, g: 180, thumb: 'fries-red' },
      { id: 'm-loaded', name: 'Loaded Cheese Fries', desc: 'Cheddar sauce, crispy onion, chives.', price: 18.9, g: 260, thumb: 'fries-cheese' },
      { id: 'm-rings', name: 'Onion Rings', desc: 'Beer batter, sweet onion, ranch dip.', price: 14.9, g: 170, thumb: 'rings' },
      { id: 'm-curly', name: 'Curly Fries', desc: 'Seasoned curls with spicy dust.', price: 13.9, g: 175, thumb: 'fries-curly' },
    ],
  },
  {
    id: 'pizza',
    title: 'Pizza',
    kicker: 'Chapter Four',
    items: [
      { id: 'm-pep', name: 'Pepperoni', desc: 'Stone baked, curled pepperoni, hot honey.', price: 44.9, g: 780, thumb: 'pizza-pepperoni' },
      { id: 'm-four', name: 'Four Cheese', desc: 'Mozzarella, gorgonzola, parmesan, provolone.', price: 46.9, g: 820, thumb: 'pizza-cheese' },
      { id: 'm-honey', name: 'Hot Honey', desc: 'Pepperoni, jalapeño, chili honey drizzle.', price: 48.9, g: 800, thumb: 'pizza-honey' },
      { id: 'm-marg', name: 'Margherita', desc: 'San Marzano tomato, basil, fior di latte.', price: 39.9, g: 700, thumb: 'pizza-marg' },
    ],
  },
  {
    id: 'drinks',
    title: 'Drinks & Sweets',
    kicker: 'Last Chapter',
    items: [
      { id: 'm-cola', name: 'Ice Cold Cola', desc: 'Glass or cup. Always with ice.', price: 6.9, g: 300, thumb: 'cola' },
      { id: 'm-lemonade', name: 'Lemonade', desc: 'Pressed lemons, mint, not too sweet.', price: 7.9, g: 320, thumb: 'lemonade' },
      { id: 'm-shake', name: 'Vanilla Shake', desc: 'Thick enough to stand a spoon in.', price: 14.9, g: 380, thumb: 'shake' },
      { id: 'm-brownie', name: 'Choc Brownie', desc: 'Warm centre, salted top, vanilla cream.', price: 13.9, g: 190, thumb: 'brownie' },
    ],
  },
];

export const RANGE = {
  burgers: {
    label: 'Burgers',
    wall: '#cf3524',
    ink: '#ffe9c4',
    accent: '#ffd23f',
    items: [
      { id: 'r-classic', name: 'The Classic', price: 34.9, g: 420, thumb: 'b-classic', big: true },
      { id: 'r-double', name: 'Double Smash', price: 42.9, g: 560, thumb: 'b-double' },
      { id: 'r-fire', name: 'Firebird', price: 38.9, g: 500, thumb: 'b-spicy' },
      { id: 'r-mush', name: 'Truffle Shroom', price: 41.9, g: 510, thumb: 'b-mush' },
      { id: 'r-bacon', name: 'Bacon Stack', price: 39.9, g: 480, thumb: 'b-bacon' },
      { id: 'r-chicken', name: 'Crispy Chicken', price: 33.9, g: 450, thumb: 'b-chicken' },
    ],
  },
  fries: {
    label: 'Fries',
    wall: '#e3a81b',
    ink: '#2a1a08',
    accent: '#c9291b',
    items: [
      { id: 'r-loaded', name: 'Loaded Cheese', price: 18.9, g: 260, thumb: 'fries-cheese', big: true },
      { id: 'r-skin', name: 'Skin-on', price: 12.9, g: 180, thumb: 'fries-red' },
      { id: 'r-curly', name: 'Curly Fries', price: 13.9, g: 175, thumb: 'fries-curly' },
      { id: 'r-rings', name: 'Onion Rings', price: 14.9, g: 170, thumb: 'rings' },
      { id: 'r-truffle', name: 'Truffle Parm', price: 19.9, g: 200, thumb: 'fries-white' },
      { id: 'r-spicy', name: 'Spicy Dust', price: 13.9, g: 180, thumb: 'fries-green' },
    ],
  },
  combos: {
    label: 'Combos',
    wall: '#1f6b4a',
    ink: '#f4ecc8',
    accent: '#ffd23f',
    items: [
      { id: 'r-combo-classic', name: 'Classic Combo', price: 34.9, g: 720, thumb: 'combo-classic', big: true },
      { id: 'r-combo-crunch', name: 'Crunch Bucket', price: 46.9, g: 980, thumb: 'combo-crunch' },
      { id: 'r-combo-double', name: 'Double Combo', price: 42.9, g: 860, thumb: 'combo-double' },
      { id: 'r-combo-fire', name: 'Fire Combo', price: 39.9, g: 800, thumb: 'combo-fire' },
    ],
  },
};

export const SCALE_FOODS = [
  { id: 's-classic', name: 'Classic Burger', price: 24.9, g: 420, thumb: 'b-classic' },
  { id: 's-double', name: 'Double Burger', price: 32.9, g: 560, thumb: 'b-double' },
  { id: 's-fries', name: 'Fries', price: 8.9, g: 180, thumb: 'fries-red' },
  { id: 's-cola', name: 'Cola', price: 6.9, g: 300, thumb: 'cola' },
  { id: 's-rings', name: 'Onion Rings', price: 9.9, g: 170, thumb: 'rings' },
];

export const SCALE_COMBOS = [
  { id: 'sc-classic', name: 'Classic Combo', needs: { 's-classic': 1, 's-fries': 1, 's-cola': 1 }, price: 34.9, addName: 'Classic Combo', weight: 720 },
  { id: 'sc-double', name: 'Double Combo', needs: { 's-double': 1, 's-fries': 1, 's-cola': 1 }, price: 42.9, addName: 'Double Combo', weight: 860 },
  { id: 'sc-share', name: 'Sharing Stack', needs: { 's-double': 1, 's-rings': 1 }, price: 37.9, addName: 'Sharing Stack', weight: 730 },
];

export const OFFERS = [
  {
    id: 'twofer',
    kicker: 'TUESDAY · ALL DAY',
    words: ['2 FOR', 'TUESDAY'],
    price: 29.9,
    was: 44.9,
    note: 'Two Classic burgers. One low price.',
    wall: '#c9291b',
    ink: '#ffe9b8',
    accent: '#ffd23f',
    thumbs: ['b-classic', 'b-classic'],
    addName: '2 for Tuesday',
    weight: 840,
  },
  {
    id: 'friesfeast',
    kicker: 'SHARING IS CARING',
    words: ['FRIES', 'FEAST'],
    price: 39.9,
    was: 56.6,
    note: 'A crunch bucket, two fries and a cola.',
    wall: '#e3a81b',
    ink: '#2a1a08',
    accent: '#c9291b',
    thumbs: ['combo-crunch', 'fries-red'],
    addName: 'Fries Feast',
    weight: 1100,
  },
  {
    id: 'pizzanight',
    kicker: 'FRIDAY NIGHT',
    words: ['PIZZA', 'NIGHT'],
    price: 27.9,
    was: 39.8,
    note: 'Any pizza and a cola. Bring a friend.',
    wall: '#1f6b4a',
    ink: '#f4ecc8',
    accent: '#ffd23f',
    thumbs: ['pizza-pepperoni'],
    addName: 'Pizza Night',
    weight: 980,
  },
];

export const WALL_PICS = [
  {
    img: '/img/eat-burger.jpg',
    headline: 'Bite first. Talk later.',
    dish: 'The Classic',
    item: { id: 'wall-classic', name: 'The Classic (from the wall)', price: 34.9, weight: 420 },
  },
  {
    img: '/img/eat-pizza.jpg',
    headline: 'Cheese has no brakes.',
    dish: 'Pepperoni Pizza',
    item: { id: 'wall-pizza', name: 'Pepperoni Pizza', price: 44.9, weight: 780 },
  },
  {
    img: '/img/eat-fries.jpg',
    headline: 'Hands off my fries.',
    dish: 'Fries + Cola',
    item: { id: 'wall-fries', name: 'Fries + Cola', price: 17.9, weight: 480 },
  },
];
