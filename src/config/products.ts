export type ProductCategoryId =
  | 'all'
  | 'holiday'
  | 'cakes'
  | 'puffs'
  | 'beverages'
  | 'breads'
  | 'snacks'
  | 'sweets'

export interface BakeryProduct {
  id: string
  category: Exclude<ProductCategoryId, 'all'>
  name: string
  description: string
  portion: string
  priceInr: number
  tag?: string
  image?: string
}

export const PRODUCT_CATEGORIES: Array<{
  id: ProductCategoryId
  label: string
}> = [
  { id: 'all', label: 'All Items' },
  { id: 'holiday', label: 'Christmas & New Year' },
  { id: 'cakes', label: 'Cakes & Pastries' },
  { id: 'puffs', label: 'Puffs & Savoury' },
  { id: 'beverages', label: 'Juices, Tea & Coffee' },
  { id: 'breads', label: 'Breads & Buns' },
  { id: 'snacks', label: 'Mixtures & Chips' },
  { id: 'sweets', label: 'Sweets & Cookies' },
]

export const BAKERY_PRODUCTS: BakeryProduct[] = [
  // Christmas & New Year Specials
  {
    id: 'holiday-plum-cake',
    category: 'holiday',
    name: 'Rich Christmas Plum Cake',
    description: 'Traditional spiced fruit cake baked with black raisins, cashews, almonds, and caramel.',
    portion: '1 kg',
    priceInr: 850,
    tag: 'Christmas Special',
  },
  {
    id: 'holiday-yule-log',
    category: 'holiday',
    name: 'Chocolate Yule Log Roll',
    description: 'Rolled soft cocoa sponge filled with whipped chocolate truffle cream and festive berries.',
    portion: '500 g',
    priceInr: 680,
    tag: 'Limited Batch',
  },
  {
    id: 'holiday-new-year-cake',
    category: 'holiday',
    name: 'New Year 2027 Gold Celebration Cake',
    description: 'Vanilla bean and salted caramel layered cake finished with edible gold shimmer.',
    portion: '1 kg',
    priceInr: 1450,
    tag: 'New Year 2027',
  },
  {
    id: 'holiday-gingerbread',
    category: 'holiday',
    name: 'Spiced Gingerbread & Honey Cookies',
    description: 'Crisp cinnamon, ginger, and honey cookies baked golden for winter tea.',
    portion: '200 g Pack',
    priceInr: 180,
    tag: 'Festive Bake',
  },
  {
    id: 'holiday-gift-hamper',
    category: 'holiday',
    name: 'Festive Sweets & Dry-Fruit Gift Box',
    description: 'Assorted cashew fudge, ghee Mysore Pak, and roasted nuts packed in a KRISH box.',
    portion: '500 g Box',
    priceInr: 520,
    tag: 'Gift Edition',
  },
  {
    id: 'holiday-spiced-apple',
    category: 'holiday',
    name: 'Warm Spiced Cinnamon Apple Drink',
    description: 'Winter apple and cranberry infusion gently simmered with cinnamon and clove.',
    portion: '250 ml',
    priceInr: 95,
  },

  // Cakes & Pastries
  {
    id: 'cake-truffle',
    category: 'cakes',
    name: 'Signature Chocolate Truffle Cake',
    description: 'Rich dark chocolate fudge layered over soft cocoa sponge.',
    portion: '1 kg',
    priceInr: 1250,
    tag: 'House Special',
  },
  {
    id: 'cake-tiered',
    category: 'cakes',
    name: 'Two-Tier Celebration Cake',
    description: 'Five-layer celebration cake finished with cocoa cream and gold trim.',
    portion: '2 kg',
    priceInr: 2250,
    tag: 'Made Fresh',
  },
  {
    id: 'cake-butterscotch',
    category: 'cakes',
    name: 'Butterscotch Crunch Cake',
    description: 'Caramelized nut crunch folded into whipped vanilla cream and honey sponge.',
    portion: '1 kg',
    priceInr: 950,
  },
  {
    id: 'cake-pineapple',
    category: 'cakes',
    name: 'Fresh Pineapple Cream Cake',
    description: 'Light sponge layered with house-simmered pineapple compote and fresh cream.',
    portion: '1 kg',
    priceInr: 850,
  },
  {
    id: 'pastry-red-velvet',
    category: 'cakes',
    name: 'Red Velvet Cream Pastry',
    description: 'Velvety cocoa sponge topped with whipped cream-cheese frosting.',
    portion: '1 Slice',
    priceInr: 140,
  },
  {
    id: 'pastry-black-forest',
    category: 'cakes',
    name: 'Classic Black Forest Pastry',
    description: 'Chocolate sponge, whipped cream, and dark cherry compote with chocolate curls.',
    portion: '1 Slice',
    priceInr: 110,
  },

  // Puffs & Savoury Bakes
  {
    id: 'puff-veg',
    category: 'puffs',
    name: 'Classic Masala Veg Puff',
    description: 'Crisp flaky butter pastry filled with spiced potato, peas, and herbs.',
    portion: '1 Piece',
    priceInr: 35,
    tag: 'Hot from Oven',
  },
  {
    id: 'puff-paneer',
    category: 'puffs',
    name: 'Spiced Cottage Cheese (Paneer) Puff',
    description: 'Roasted cottage cheese cubes tossed in smoky bell-pepper masala inside golden layers.',
    portion: '1 Piece',
    priceInr: 55,
    tag: 'Popular',
  },
  {
    id: 'puff-egg',
    category: 'puffs',
    name: 'Pepper Masala Egg Puff',
    description: 'Flaky puff pastry folded over spiced boiled egg and caramelized onion.',
    portion: '1 Piece',
    priceInr: 45,
  },
  {
    id: 'puff-chicken',
    category: 'puffs',
    name: 'Roasted Pepper Chicken Puff',
    description: 'Slow-cooked minced chicken with crushed black pepper and curry leaf aroma.',
    portion: '1 Piece',
    priceInr: 65,
  },
  {
    id: 'puff-cheese-corn',
    category: 'puffs',
    name: 'Sweet Corn & Cheese Puff',
    description: 'Creamy golden sweet corn and melted cheddar baked inside crisp pastry.',
    portion: '1 Piece',
    priceInr: 50,
  },
  {
    id: 'puff-mushroom',
    category: 'puffs',
    name: 'Garlic Mushroom Herb Puff',
    description: 'Sauteed button mushrooms with roasted garlic and thyme in flaky crust.',
    portion: '1 Piece',
    priceInr: 55,
  },
  {
    id: 'savoury-samosa',
    category: 'puffs',
    name: 'Baked Mini Samosa & Kachori Pack',
    description: 'Lightly baked spiced lentil and potato bites for evening tea.',
    portion: '4 Pieces',
    priceInr: 80,
  },

  // Juices, Tea & Coffee
  {
    id: 'bev-masala-tea',
    category: 'beverages',
    name: 'Fresh Ginger Cardamom Tea',
    description: 'Slow-brewed Assam tea simmered with crushed green cardamom and ginger.',
    portion: '150 ml',
    priceInr: 30,
    tag: 'Fresh Brew',
  },
  {
    id: 'bev-filter-coffee',
    category: 'beverages',
    name: 'South Indian Filter Coffee',
    description: 'Rich roasted coffee decoction frothed with farm-fresh warm milk.',
    portion: '150 ml',
    priceInr: 45,
    tag: 'Signature',
  },
  {
    id: 'bev-cold-coffee',
    category: 'beverages',
    name: 'Chilled Espresso Cold Coffee',
    description: 'Blended dark roast coffee with chilled milk and soft vanilla cream.',
    portion: '300 ml',
    priceInr: 110,
  },
  {
    id: 'bev-lemon-mint',
    category: 'beverages',
    name: 'Fresh Lemon & Mint Cooler',
    description: 'Hand-pressed lime juice muddled with garden mint and a hint of sea salt.',
    portion: '300 ml',
    priceInr: 70,
  },
  {
    id: 'bev-watermelon',
    category: 'beverages',
    name: 'Cold-Pressed Watermelon Juice',
    description: 'Chilled seasonal watermelon pressed fresh with zero added sugar.',
    portion: '300 ml',
    priceInr: 85,
  },
  {
    id: 'bev-pomegranate',
    category: 'beverages',
    name: 'Pure Fresh Pomegranate Juice',
    description: '100% cold-pressed ruby pomegranate juice, packed fresh to order.',
    portion: '300 ml',
    priceInr: 110,
  },

  // Breads & Soft Buns
  {
    id: 'bread-milk',
    category: 'breads',
    name: 'Soft Farm Milk Bread',
    description: 'Pillowy white sandwich loaf baked daily for morning toast and sandwiches.',
    portion: '400 g Loaf',
    priceInr: 55,
  },
  {
    id: 'bread-wheat',
    category: 'breads',
    name: '100% Whole Wheat Brown Bread',
    description: 'Hearty stone-milled whole grain loaf with light honey sweetness.',
    portion: '400 g Loaf',
    priceInr: 65,
  },
  {
    id: 'bun-cream',
    category: 'breads',
    name: 'Fresh Whipped Cream Bun',
    description: 'Soft golden sweet buns split and filled with chilled vanilla buttercream.',
    portion: '2 Pieces',
    priceInr: 40,
    tag: 'Kids Favourite',
  },
  {
    id: 'bun-butter-jam',
    category: 'breads',
    name: 'Warm Butter & Fruit Jam Bun',
    description: 'Classic soft bakery bun layered with salted butter and mixed fruit jam.',
    portion: '2 Pieces',
    priceInr: 45,
  },
  {
    id: 'bun-garlic-rolls',
    category: 'breads',
    name: 'Roasted Garlic Herb Dinner Rolls',
    description: 'Soft pull-apart savoury buns brushed with garlic butter and herbs.',
    portion: '6 Pieces',
    priceInr: 75,
  },
  {
    id: 'bun-cinnamon',
    category: 'breads',
    name: 'Cinnamon & Raisin Swirl Bun',
    description: 'Tender glazed roll spiraled with Ceylon cinnamon sugar and plump raisins.',
    portion: '1 Piece',
    priceInr: 60,
  },

  // Home-Need Snacks: Mixtures & Chips
  {
    id: 'snack-special-mixture',
    category: 'snacks',
    name: 'Classic South Indian Special Mixture',
    description: 'Crisp gram-flour sev, roasted peanuts, cashews, and fried curry leaves.',
    portion: '250 g Pack',
    priceInr: 110,
    tag: 'Home Essential',
  },
  {
    id: 'snack-cornflakes-mixture',
    category: 'snacks',
    name: 'Roasted Cornflakes & Nut Mixture',
    description: 'Light crunchy cornflakes tossed with spiced almonds, raisins, and curry leaves.',
    portion: '250 g Pack',
    priceInr: 120,
  },
  {
    id: 'snack-banana-chips',
    category: 'snacks',
    name: 'Thin Salted Banana Chips',
    description: 'Crisp golden raw banana slices cooked in pure coconut oil with sea salt.',
    portion: '200 g Pack',
    priceInr: 100,
    tag: 'Pure Coconut Oil',
  },
  {
    id: 'snack-potato-chips',
    category: 'snacks',
    name: 'Crispy Masala Potato Chips',
    description: 'Wafer-thin farm potatoes dusted with mild chilli, pepper, and rock salt.',
    portion: '200 g Pack',
    priceInr: 85,
  },
  {
    id: 'snack-murukku',
    category: 'snacks',
    name: 'Crisp Butter Murukku Spirals',
    description: 'Hand-spun rice and lentil spirals fried light and crunchy with cumin.',
    portion: '250 g Pack',
    priceInr: 115,
  },
  {
    id: 'snack-ribbon-pakoda',
    category: 'snacks',
    name: 'Spicy Garlic Ribbon Crisps',
    description: 'Traditional crunchy chickpea ribbons seasoned with roasted garlic and chilli.',
    portion: '250 g Pack',
    priceInr: 105,
  },
  {
    id: 'snack-cashew-peanuts',
    category: 'snacks',
    name: 'Pepper Roasted Cashews & Peanuts',
    description: 'Whole roasted cashews and skin-on peanuts tossed in cracked black pepper.',
    portion: '200 g Pack',
    priceInr: 180,
  },

  // Sweets & Bakery Cookies
  {
    id: 'sweet-mysore-pak',
    category: 'sweets',
    name: 'Pure Ghee Soft Mysore Pak',
    description: 'Melt-in-the-mouth gram flour sweet slow-cooked in pure clarified butter.',
    portion: '250 g Box',
    priceInr: 190,
    tag: 'Pure Ghee',
  },
  {
    id: 'sweet-kaju-katli',
    category: 'sweets',
    name: 'Silver-Leaf Cashew Fudge (Kaju Katli)',
    description: 'Smooth diamond-cut cashew sweet crafted with fine ground cashews.',
    portion: '250 g Box',
    priceInr: 280,
  },
  {
    id: 'sweet-coconut-macaroons',
    category: 'sweets',
    name: 'Toasted Coconut Macaroons',
    description: 'Golden crisp-edged coconut domes with a chewy, sweet centre.',
    portion: '200 g Pack',
    priceInr: 140,
  },
  {
    id: 'cookie-salt-biscuits',
    category: 'sweets',
    name: 'Bakery Butter Salt Biscuits',
    description: 'Classic flaky tea-time biscuits with balanced sweet and savoury butter notes.',
    portion: '250 g Pack',
    priceInr: 120,
    tag: 'Tea-Time Classic',
  },
  {
    id: 'cookie-choco-almond',
    category: 'sweets',
    name: 'Dark Chocolate & Almond Cookies',
    description: 'Crisp-edged butter cookies studded with dark chocolate chunks and toasted almonds.',
    portion: '200 g Pack',
    priceInr: 160,
  },
  {
    id: 'cookie-rusk',
    category: 'sweets',
    name: 'Twice-Baked Cardamom Milk Rusk',
    description: 'Crunchy golden tea toast lightly scented with cardamom for morning chai.',
    portion: '250 g Pack',
    priceInr: 95,
  },
]
