// Ready-made site content for each dish / product type shown as a button at
// the top of Themes -> Website Templates (Bakery, South Indian, North Indian).
// Key format: "<website-template-id>:<type-id>". Clicking a type button loads
// this content (hero copy, welcome text, menu with Add to Cart, hours) into
// the site. All copy and prices are sample content to be replaced.

const IMG = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=72`;

// Photo pools (ids already used elsewhere in this project). Every dish takes the
// NEXT unused photos of its group, so items get different pictures instead of
// all sharing one.
const POOLS = {
  choc: ["1606313564200-e75d5e30476c", "1578985545062-69928b1d9587", "1488477181946-6428a0291777", "1535141192574-5d4897c13136", "1486427944299-d1955d23e34d"],
  cake: ["1486427944299-d1955d23e34d", "1558961363-fa8fdf82db35", "1464349095431-e9a21285b5f3", "1535141192574-5d4897c13136", "1488477181946-6428a0291777", "1578985545062-69928b1d9587"],
  pastry: ["1495147466023-ac5c588e2e94", "1555507036-ab1f4038808a", "1587314168485-3236d6710814", "1569864358642-9d1684040f43", "1464349095431-e9a21285b5f3"],
  bread: ["1509440159596-0249088772ff", "1517433670267-08bbd4be890f", "1549931319-a545dcf3bc73", "1555507036-ab1f4038808a", "1495147466023-ac5c588e2e94"],
  cookie: ["1499636136210-6f4ee915583e", "1621303837174-89787a7d4729", "1558961363-fa8fdf82db35", "1464349095431-e9a21285b5f3", "1606313564200-e75d5e30476c"],
  sweet: ["1599785209707-a456fc1337bb", "1563729784474-d77dbb933a9e", "1587314168485-3236d6710814", "1535141192574-5d4897c13136", "1555507036-ab1f4038808a"],
  coffee: ["1495474472287-4d71bcdd2085", "1447933601403-0c6688de566e", "1501339847302-ac426a4a7cbb", "1509042239860-f550ce710b93", "1517256064527-09c73fc73e38", "1525610553991-2bede1a236e2", "1442512595331-e89e73853f31"],
  tiffin: ["1668236543090-82eba5ee5976", "1589301760014-d929f3979dbc", "1626777552726-4a6b54c97e46", "1630383249896-424e482df921", "1514432324607-a09d9b4aefdd"],
  meals: ["1552566626-52f8b828add9", "1633945274405-b6c8069047b0", "1588166524941-3bf61a9c41db", "1512621776951-a57141f2eefd", "1546069901-ba9599a7e63c", "1589301760014-d929f3979dbc"],
  grill: ["1585937421612-70a008356fbe", "1546833999-b9f581a1996d", "1517248135467-4c7edcad34c4", "1599488615731-7e5c2823ff28", "1544025162-d76694265947", "1610192244261-3f33de3f55e4"],
  curry: ["1565557623262-b51c2513a641", "1588166524941-3bf61a9c41db", "1610192244261-3f33de3f55e4", "1599488615731-7e5c2823ff28", "1633945274405-b6c8069047b0"],
  biryani: ["1563379091339-03b21ab4a4f8", "1633945274405-b6c8069047b0", "1588166524941-3bf61a9c41db", "1585937421612-70a008356fbe"],
  seafood: ["1559847844-5315695dadae", "1534422298391-e4f8c172dddb", "1546833999-b9f581a1996d", "1585937421612-70a008356fbe"],
  filler: ["1504674900247-0877df9cc836", "1540189549336-e6e99c3679fe", "1546069901-ba9599a7e63c", "1512621776951-a57141f2eefd", "1414235077428-338989a2e8c0", "1432139555190-58524dae6a55"],
};
const GROUP_RULES = [
  [/biryani|pulao/, "biryani"],
  [/fish|prawn|seafood|crab/, "seafood"],
  [/macaron|croissant|puff|éclair|eclair|tart|pastr|danish/, "pastry"],
  [/brownie|truffle|chocolate|fudge/, "choc"],
  [/cake|gateau|velvet|butterscotch|jar/, "cake"],
  [/cookie|biscuit|shortbread/, "cookie"],
  [/coffee|kaapi|latte/, "coffee"],
  [/halwa|peda|katli|mysore|gulab|baklava|badam|sweet|jamun/, "sweet"],
  [/dosa|idli|vada|pongal|bajji|uttapam/, "tiffin"],
  [/meals|thali|sadhya|curd rice|lemon|tamarind|combo|salan|raita/, "meals"],
  [/tikka|kebab|seekh|mutton|kola|tandoor|chicken/, "grill"],
  [/paneer|curry|dal|chole|butter|josh|masala|hara/, "curry"],
  [/bread|loaf|baguette|bun|naan|roti|parotta|paratha|basket/, "bread"],
];
const IMAGES_PER_ITEM = 10;
const FAMILY_OF = {
  choc: "dessert", cake: "dessert", pastry: "dessert", bread: "dessert", cookie: "dessert", sweet: "dessert",
  coffee: "coffee",
  tiffin: "indian", meals: "indian", grill: "indian", curry: "indian", biryani: "indian", seafood: "indian", filler: "indian",
};
const uniq = (arr) => arr.filter((x, i) => arr.indexOf(x) === i);
const FAMILY_POOLS = {};
FAMILY_POOLS.dessert = uniq(["choc", "cake", "pastry", "bread", "cookie", "sweet"].flatMap((g) => POOLS[g]));
FAMILY_POOLS.coffee = uniq([...POOLS.coffee, ...FAMILY_POOLS.dessert]);
FAMILY_POOLS.indian = uniq(["tiffin", "meals", "grill", "curry", "biryani", "seafood", "filler"].flatMap((g) => POOLS[g]));

const _ptr = {};
const _cache = {};
const rotate = (arr, n) => (arr.length ? [...arr.slice(n % arr.length), ...arr.slice(0, n % arr.length)] : []);

// Returns 10 DIFFERENT photo urls for a dish (memoised per name): the dish's own
// type first, then related photos from the same family. Each dish starts at a
// different place in the pool, so neighbouring cards look different.
export const imagesFor = (name) => {
  if (_cache[name]) return _cache[name];
  const n = String(name).toLowerCase();
  const g = (GROUP_RULES.find(([re]) => re.test(n)) || [null, "filler"])[1];
  const p = _ptr[g] || 0;
  _ptr[g] = p + 1;
  const ids = uniq([
    ...rotate(POOLS[g], p),
    ...rotate(FAMILY_POOLS[FAMILY_OF[g]], p * 3),
    ...rotate(POOLS.filler, p),
  ]).slice(0, IMAGES_PER_ITEM);
  _cache[name] = ids.map(IMG);
  return _cache[name];
};

const it = (name, desc, price, extra = {}) => ({ name, desc, price, isVeg: true, image: imagesFor(name)[0], images: imagesFor(name), ...extra });
const nv = (name, desc, price, extra = {}) => ({ name, desc, price, isVeg: false, image: imagesFor(name)[0], images: imagesFor(name), ...extra });

const base = (o) => ({
  showcase: null,
  primaryBtnText: "View Menu",
  secondaryBtnText: "Order Now",
  spotlightAction: "Order Now →",
  ...o,
});

export const TYPE_TEMPLATE_CONTENT = {
  // ───────────── Bakery ─────────────
  "bakery:bread": base({
    pageTitle: "Fresh-Baked Bread, Every Morning",
    badgeText: "🍞 Baked Fresh Daily · Slow-Fermented",
    subtitle: "Crusty loaves, soft buns and wholesome bakes, made with slow fermentation and no preservatives.",
    spotlightTag: "Today's Bake", spotlightTitle: "Sourdough Country Loaf",
    spotlightDesc: "36-hour fermented dough with a crackling golden crust.",
    spotlightInfo: "Out of the oven at 8 AM", spotlightAction: "Order Bread →",
    welcome: "Welcome to our bread bakery. Our dough rests overnight, our ovens are lit before sunrise, and every loaf is shaped by hand. Come early — the best loaves go first.",
    menuTitle: "Our Breads", itemLabel: "bread",
    menuItems: [
      it("Sourdough Country Loaf", "Slow-fermented wheat loaf with a chewy crumb and blistered crust", "₹240", { weight: "500 g", tag: "Bestseller", shelfLife: "3 days", ingredients: "Flour, water, sourdough starter, salt", allergens: "Gluten", storage: "Paper bag at room temperature" }),
      it("Multigrain Seed Loaf", "Oats, flax, sunflower and pumpkin seeds baked into a soft brown loaf", "₹180", { weight: "400 g", shelfLife: "3 days", ingredients: "Whole wheat, oats, mixed seeds, jaggery, yeast", allergens: "Gluten", storage: "Airtight bag" }),
      it("Garlic Butter Baguette", "Crisp baguette brushed with garlic and herb butter", "₹120", { weight: "250 g", tag: "Fresh daily", shelfLife: "1 day", ingredients: "Flour, butter, garlic, parsley", allergens: "Gluten, dairy", storage: "Re-crisp in oven 4 min" }),
      it("Soft Milk Buns (6 pcs)", "Pillowy buns, perfect for burgers and breakfast", "₹110", { weight: "6 pcs", shelfLife: "2 days", ingredients: "Flour, milk, butter, yeast, sugar", allergens: "Gluten, dairy", storage: "Airtight box" }),
      it("Whole Wheat Sandwich Loaf", "Everyday sliced loaf, no maida", "₹95", { weight: "400 g", eggless: true, shelfLife: "4 days", ingredients: "Whole wheat flour, yeast, oil, jaggery", allergens: "Gluten", storage: "Cool, dry place", leadTime: "Baked to order before 6 PM for next morning" }),
      it("Olive & Rosemary Focaccia", "Olive-oil focaccia dimpled and baked with rosemary and sea salt", "₹210", { weight: "300 g", shelfLife: "2 days", ingredients: "Flour, olive oil, olives, rosemary, salt", allergens: "Gluten" }),
      it("Cheese Garlic Bread", "Toasted loaf packed with garlic butter and melted cheese", "₹140", { weight: "250 g", tag: "Bestseller", shelfLife: "1 day", ingredients: "Flour, butter, garlic, mozzarella", allergens: "Gluten, dairy" }),
      it("Ragi Multigrain Loaf", "Nutty finger-millet loaf with no maida", "₹200", { weight: "400 g", eggless: true, shelfLife: "3 days", ingredients: "Ragi, whole wheat, seeds, jaggery", allergens: "Gluten" }),
      it("Soft Pav (6 pcs)", "Fluffy dinner rolls, ready for pav bhaji and vada pav", "₹60", { weight: "6 pcs", eggless: true, shelfLife: "1 day", ingredients: "Flour, milk, yeast, butter", allergens: "Gluten, dairy" }),
      it("Rustic Ciabatta", "Open-crumb Italian loaf with a crisp crust", "₹150", { weight: "300 g", shelfLife: "2 days", ingredients: "Flour, water, yeast, olive oil", allergens: "Gluten" }),
    ],
    hoursTitle: "Bakery Hours",
    hours: [
      { day: "Fresh Bread Out", time: "Daily from 8:00 AM" },
      { day: "Store Hours", time: "8:00 AM – 9:00 PM" },
      { day: "Bulk & Café Orders", time: "Order 24 hours in advance" },
    ],
  }),
  "bakery:cakes": base({
    pageTitle: "Cakes for Every Celebration",
    badgeText: "🎂 Custom Cakes · Eggless Options · Same-Day Delivery",
    subtitle: "Birthday, wedding and everyday cakes, baked fresh and finished by hand.",
    spotlightTag: "Signature", spotlightTitle: "Belgian Chocolate Truffle",
    spotlightDesc: "Layers of dark chocolate sponge and silky ganache.",
    spotlightInfo: "Order before 5 PM for same-day delivery", spotlightAction: "Order a Cake →",
    welcome: "Welcome to our cake studio. Choose a classic from the menu or tell us your idea for a custom cake — flavour, size, message and design are all yours.",
    menuTitle: "Celebration Cakes", itemLabel: "cake",
    menuItems: [
      it("Belgian Chocolate Truffle (1 kg)", "Dark chocolate sponge layered with truffle ganache", "₹999", { weight: "1 kg", serves: "8-10", eggless: true, tag: "Bestseller", shelfLife: "2 days", ingredients: "Dark chocolate, cocoa sponge, cream, sugar", allergens: "Gluten, dairy", storage: "Keep refrigerated", leadTime: "Same day if ordered before 5 PM" }),
      it("Red Velvet Cream Cheese (1 kg)", "Crimson sponge with tangy cream cheese frosting", "₹899", { weight: "1 kg", serves: "8-10", eggless: true, shelfLife: "2 days", ingredients: "Flour, cocoa, cream cheese, butter, sugar", allergens: "Gluten, dairy", storage: "Keep refrigerated", leadTime: "Same day if ordered before 5 PM" }),
      it("Fresh Fruit Gateau (1 kg)", "Vanilla chiffon with whipped cream and seasonal fruit", "₹799", { weight: "1 kg", serves: "8-10", eggless: true, shelfLife: "1 day", ingredients: "Vanilla sponge, cream, seasonal fruit", allergens: "Gluten, dairy", storage: "Refrigerate; eat the same day", leadTime: "Same day if ordered before 5 PM" }),
      it("Butterscotch Crunch (500 g)", "Caramel cream layered with praline crunch", "₹575", { weight: "500 g", serves: "4-6", shelfLife: "2 days", ingredients: "Vanilla sponge, butterscotch, cream, praline", allergens: "Gluten, eggs, dairy, tree nuts", storage: "Keep refrigerated", leadTime: "12 hours" }),
      it("Custom Photo / Theme Cake", "Your design, message or photo printed on an edible sheet", "₹1,299", { weight: "1 kg", serves: "8-10", tag: "Custom", shelfLife: "2 days", ingredients: "Sponge of your choice, cream, edible print", allergens: "Gluten, dairy", storage: "Keep refrigerated", leadTime: "24 hours notice" }),
      it("Black Forest Cake (1 kg)", "Chocolate sponge, whipped cream and dark cherries", "₹749", { weight: "1 kg", serves: "8-10", shelfLife: "2 days", ingredients: "Cocoa sponge, cream, cherries, chocolate shavings", allergens: "Gluten, dairy", leadTime: "Same day if ordered before 5 PM" }),
      it("Pineapple Cream Cake (500 g)", "Light vanilla sponge with pineapple and fresh cream", "₹499", { weight: "500 g", serves: "4-6", eggless: true, shelfLife: "1 day", ingredients: "Vanilla sponge, cream, pineapple", allergens: "Gluten, dairy" }),
      it("Mango Delight Cake (1 kg)", "Alphonso mango cream layered with soft sponge", "₹899", { weight: "1 kg", serves: "8-10", eggless: true, tag: "Seasonal", shelfLife: "1 day", ingredients: "Sponge, mango pulp, cream", allergens: "Gluten, dairy" }),
      it("Chocolate Overload Cake (1 kg)", "Triple chocolate layers, ganache and choco chips", "₹1,050", { weight: "1 kg", serves: "8-10", tag: "Gift box", shelfLife: "2 days", ingredients: "Cocoa sponge, ganache, chocolate chips", allergens: "Gluten, eggs, dairy" }),
      it("Cupcake Box (6 pcs)", "Assorted vanilla, chocolate and red velvet cupcakes", "₹420", { weight: "6 pcs", shelfLife: "2 days", ingredients: "Flour, butter, sugar, cream cheese frosting", allergens: "Gluten, eggs, dairy" }),
    ],
    hoursTitle: "Ordering & Delivery",
    hours: [
      { day: "Same-Day Delivery", time: "Order before 5:00 PM" },
      { day: "Custom Cakes", time: "24 hours advance notice" },
      { day: "Store Hours", time: "10:00 AM – 10:00 PM" },
    ],
  }),
  "bakery:pastries": base({
    pageTitle: "Handcrafted Pastries & Patisserie",
    badgeText: "🥐 Buttery · Flaky · Made Fresh Every Morning",
    subtitle: "French-style croissants, tarts and éclairs laminated and filled by hand each day.",
    spotlightTag: "Fresh Today", spotlightTitle: "Butter Croissant",
    spotlightDesc: "27 layers of cultured butter dough, baked golden.",
    spotlightInfo: "Best within a few hours of baking", spotlightAction: "Order Pastries →",
    welcome: "Welcome to our patisserie. Every pastry is made in small batches with real butter and seasonal fillings. Pair one with a coffee and stay a while.",
    menuTitle: "Pastry Counter", itemLabel: "pastry",
    menuItems: [
      it("Butter Croissant", "Flaky, golden and made with cultured butter", "₹125", { weight: "70 g", tag: "Fresh daily", shelfLife: "1 day", ingredients: "Flour, butter, yeast, sugar, salt", allergens: "Gluten, dairy", storage: "Eat fresh; re-crisp in oven 3 min" }),
      it("Almond Croissant", "Twice-baked with almond cream and flaked almonds", "₹165", { weight: "95 g", shelfLife: "1 day", ingredients: "Croissant, almond cream, sugar syrup", allergens: "Gluten, dairy, tree nuts", storage: "Eat fresh" }),
      it("Chocolate Éclair", "Choux pastry filled with vanilla cream and glazed with chocolate", "₹150", { weight: "90 g", shelfLife: "1 day", ingredients: "Choux, cream, dark chocolate", allergens: "Gluten, eggs, dairy", storage: "Refrigerate" }),
      it("Fruit Tart", "Crisp tart shell, custard and glazed seasonal fruit", "₹180", { weight: "100 g", shelfLife: "1 day", ingredients: "Butter shell, custard, fruit, glaze", allergens: "Gluten, eggs, dairy", storage: "Refrigerate" }),
      nv("Chicken Puff", "Crisp puff pastry with a spiced chicken filling", "₹90", { weight: "110 g", shelfLife: "1 day", ingredients: "Puff pastry, chicken, onion, spices", allergens: "Gluten, dairy", storage: "Reheat in oven" }),
      it("Cinnamon Swirl Danish", "Laminated pastry with cinnamon sugar and icing", "₹140", { weight: "90 g", shelfLife: "1 day", ingredients: "Flour, butter, cinnamon, sugar", allergens: "Gluten, dairy, eggs" }),
      it("Cream Roll", "Crisp pastry cone filled with vanilla cream", "₹90", { weight: "70 g", shelfLife: "1 day", ingredients: "Puff pastry, cream, sugar", allergens: "Gluten, dairy" }),
      it("Lemon Meringue Tart", "Zesty lemon curd under toasted meringue", "₹190", { weight: "110 g", shelfLife: "1 day", ingredients: "Butter shell, lemon curd, meringue", allergens: "Gluten, eggs, dairy" }),
      it("Pain au Chocolat", "Buttery croissant dough wrapped around dark chocolate", "₹150", { weight: "85 g", tag: "Fresh daily", shelfLife: "1 day", ingredients: "Flour, butter, dark chocolate", allergens: "Gluten, dairy" }),
      it("Veg Puff", "Golden puff pastry with a spiced vegetable filling", "₹60", { weight: "100 g", shelfLife: "1 day", ingredients: "Puff pastry, potato, peas, spices", allergens: "Gluten, dairy" }),
      nv("Egg Puff", "Flaky puff with a masala-coated boiled egg", "₹55", { weight: "100 g", shelfLife: "1 day", ingredients: "Puff pastry, egg, onion, spices", allergens: "Gluten, eggs, dairy" }),
    ],
    hoursTitle: "Patisserie Hours",
    hours: [
      { day: "Fresh Batches", time: "8:30 AM and 3:30 PM" },
      { day: "Store Hours", time: "8:00 AM – 10:00 PM" },
      { day: "Party Boxes", time: "Order 24 hours in advance" },
    ],
  }),
  "bakery:cookies": base({
    pageTitle: "Cookies, Biscuits & Tea-Time Bakes",
    badgeText: "🍪 Small-Batch · No Preservatives · Gift-Ready",
    subtitle: "Buttery biscuits and chunky cookies baked in small batches, packed fresh in tins and boxes.",
    spotlightTag: "Bestseller", spotlightTitle: "Choco-Chunk Cookies",
    spotlightDesc: "Crisp edges, soft centre and big chocolate chunks.",
    spotlightInfo: "Baked fresh every afternoon", spotlightAction: "Order Cookies →",
    welcome: "Welcome to our cookie jar. Grab a warm cookie today or pick a gift tin for tomorrow — every batch is baked with real butter and packed the same day.",
    menuTitle: "Cookies & Biscuits", itemLabel: "cookie",
    menuItems: [
      it("Choco-Chunk Cookies (6 pcs)", "Crisp edges, gooey centre, dark chocolate chunks", "₹300", { weight: "6 pcs", tag: "Bestseller", shelfLife: "7 days", ingredients: "Flour, butter, dark chocolate, brown sugar, eggs", allergens: "Gluten, eggs, dairy", storage: "Airtight jar" }),
      it("Butter Shortbread Tin", "Classic crumbly shortbread in a gift tin", "₹350", { weight: "250 g", tag: "Gift tin", shelfLife: "30 days", ingredients: "Flour, butter, sugar", allergens: "Gluten, dairy", storage: "Cool, dry place" }),
      it("Oat & Jaggery Cookies", "Wholesome oat cookies sweetened with jaggery, no refined sugar", "₹220", { weight: "200 g", eggless: true, shelfLife: "14 days", ingredients: "Oats, whole wheat, jaggery, butter, raisins", allergens: "Gluten, dairy", storage: "Airtight jar" }),
      it("Masala Cashew Biscuits", "Savoury tea-time biscuits with cumin, pepper and cashew", "₹190", { weight: "200 g", eggless: true, shelfLife: "21 days", ingredients: "Flour, butter, cashew, cumin, pepper", allergens: "Gluten, dairy, tree nuts", storage: "Airtight tin" }),
      it("Assorted Cookie Gift Box", "Six flavours in one hamper-ready box", "₹650", { weight: "18 pcs", tag: "Gift box", shelfLife: "10 days", ingredients: "Assorted", allergens: "Gluten, eggs, dairy, tree nuts", storage: "Cool, dry place", leadTime: "Custom messages need 24 hours" }),
      it("Almond Biscotti", "Twice-baked crunchy biscotti with whole almonds", "₹280", { weight: "200 g", shelfLife: "30 days", ingredients: "Flour, almonds, sugar, eggs", allergens: "Gluten, eggs, tree nuts" }),
      it("Ragi Cookies", "Finger-millet cookies with jaggery and cardamom", "₹210", { weight: "200 g", eggless: true, shelfLife: "14 days", ingredients: "Ragi, jaggery, butter, cardamom", allergens: "Gluten, dairy" }),
      it("Jeera Biscuits", "Salty-cumin biscuits, perfect with chai", "₹160", { weight: "200 g", eggless: true, shelfLife: "21 days", ingredients: "Flour, butter, cumin, salt", allergens: "Gluten, dairy" }),
      it("Nankhatai (250 g)", "Old-fashioned crumbly ghee cookies", "₹240", { weight: "250 g", eggless: true, shelfLife: "15 days", ingredients: "Flour, ghee, sugar, cardamom", allergens: "Gluten, dairy" }),
      it("Double Chocolate Cookies (6 pcs)", "Cocoa cookie loaded with chocolate chunks", "₹320", { weight: "6 pcs", tag: "Bestseller", shelfLife: "7 days", ingredients: "Flour, cocoa, chocolate, butter, eggs", allergens: "Gluten, eggs, dairy" }),
    ],
    hoursTitle: "Store & Gifting",
    hours: [
      { day: "Fresh Cookies", time: "Baked daily from 2:00 PM" },
      { day: "Store Hours", time: "9:00 AM – 9:00 PM" },
      { day: "Corporate Gifting", time: "Bulk orders need 2 days notice" },
    ],
  }),

  // ───────────── South Indian ─────────────
  "south-indian:tiffin": base({
    pageTitle: "Crisp Dosas & Fluffy Idlis, Served Hot",
    badgeText: "🥞 Authentic Tiffin · Freshly Ground Batter Daily",
    subtitle: "Traditional South Indian breakfast and tiffin, made on the tawa with home-style chutneys and sambar.",
    spotlightTag: "Morning Special", spotlightTitle: "Ghee Roast Dosa",
    spotlightDesc: "Paper-thin, golden and finished with pure ghee.",
    spotlightInfo: "Served all day", spotlightAction: "Order Tiffin →",
    welcome: "Welcome — our batter is ground fresh every morning and our chutneys are made in small batches. Sit down for a hot tiffin the way it is meant to be eaten.",
    menuTitle: "Tiffin Menu", itemLabel: "dish",
    menuItems: [
      it("Ghee Roast Dosa", "Crisp golden dosa with ghee, sambar and two chutneys", "₹110", { tag: "Bestseller", ingredients: "Rice, urad dal, ghee, fenugreek", allergens: "Dairy" }),
      it("Masala Dosa", "Crisp dosa stuffed with spiced potato masala", "₹100", { ingredients: "Rice, urad dal, potato, onion, mustard, curry leaves" }),
      it("Idli (3 pcs) with Sambar", "Soft steamed idlis with sambar and coconut chutney", "₹70", { ingredients: "Rice, urad dal, sambar, coconut" , allergens: "None of the top allergens"}),
      it("Medu Vada (2 pcs)", "Crisp on the outside, fluffy inside", "₹75", { ingredients: "Urad dal, pepper, curry leaves, ginger" }),
      it("Pongal", "Ghee-rich rice and moong dal with pepper and cashew", "₹90", { ingredients: "Rice, moong dal, ghee, pepper, cashew", allergens: "Dairy, tree nuts" }),
      it("Rava Masala Dosa", "Crisp semolina dosa with potato masala", "₹110", { ingredients: "Rava, rice flour, potato, onion, cumin" }),
      it("Onion Uttapam", "Thick, soft uttapam topped with onion and green chilli", "₹95", { ingredients: "Rice, urad dal, onion, chilli, coriander" }),
      it("Ven Pongal & Vada Combo", "Peppery pongal with a crisp medu vada", "₹120", { tag: "Morning special", ingredients: "Rice, moong dal, ghee, pepper", allergens: "Dairy" }),
      it("Mini Idli Sambar Bowl", "Bite-sized idlis soaked in hot sambar", "₹90", { ingredients: "Rice, urad dal, sambar" }),
      it("Set Dosa (3 pcs)", "Soft, spongy dosas served with vada curry", "₹100", { ingredients: "Rice, poha, urad dal, potato curry" }),
      it("Podi Idli", "Idli tossed in ghee and spicy gunpowder", "₹85", { tag: "Bestseller", ingredients: "Idli, ghee, lentil podi", allergens: "Dairy" }),
    ],
    hoursTitle: "Tiffin Timings",
    hours: [
      { day: "Breakfast Tiffin", time: "6:30 AM – 11:30 AM" },
      { day: "Evening Tiffin", time: "4:00 PM – 9:30 PM" },
      { day: "Sunday", time: "6:30 AM – 10:00 PM" },
    ],
  }),
  "south-indian:meals": base({
    pageTitle: "Full Meals on a Banana Leaf",
    badgeText: "🍛 Traditional Sadhya-Style · Unlimited Servings",
    subtitle: "Rice, sambar, rasam, poriyal and payasam served the traditional way, with unlimited refills.",
    spotlightTag: "Lunch Special", spotlightTitle: "Unlimited Veg Meals",
    spotlightDesc: "Served with seasonal vegetables, papad and payasam.",
    spotlightInfo: "12:00 PM – 3:30 PM", spotlightAction: "Reserve a Seat →",
    welcome: "Welcome — sit down to a full banana-leaf meal cooked in the traditional way. Sambar, rasam and curries are refilled until you say stop.",
    menuTitle: "Meals & Combos", itemLabel: "meal",
    menuItems: [
      it("Unlimited Veg Meals", "Rice, sambar, rasam, kootu, poriyal, curd, papad, payasam", "₹220", { tag: "Bestseller", ingredients: "Seasonal vegetables, rice, lentils, coconut", allergens: "Dairy" }),
      it("Mini Meals", "Rice, sambar, rasam, one poriyal, curd and pickle", "₹150", { ingredients: "Rice, lentils, vegetables", allergens: "Dairy" }),
      it("Curd Rice Combo", "Creamy curd rice with pickle, papad and a sweet", "₹110", { ingredients: "Rice, curd, mustard, curry leaves", allergens: "Dairy" }),
      it("Lemon / Tamarind Rice Combo", "Tangy South Indian rice with vada", "₹120", { ingredients: "Rice, tamarind or lemon, peanuts, curry leaves", allergens: "Peanuts" }),
      it("Sadhya Feast (Weekends)", "Traditional sadhya with 20+ items and two payasams", "₹380", { tag: "Weekend", leadTime: "Book a seat in advance", ingredients: "Seasonal vegetables, coconut, jaggery", allergens: "Dairy, tree nuts" }),
      it("Kerala Sadhya Mini", "Rice, parippu, sambar, avial, thoran and payasam", "₹260", { ingredients: "Rice, lentils, vegetables, coconut", allergens: "Dairy" }),
      it("Sambar Rice Combo", "Comforting sambar rice with papad and pickle", "₹120", { ingredients: "Rice, toor dal, vegetables, tamarind" }),
      it("Bisi Bele Bath", "Spiced Karnataka lentil rice with ghee", "₹130", { tag: "Bestseller", ingredients: "Rice, dal, vegetables, bath masala, ghee", allergens: "Dairy" }),
      it("Puliyogare & Curd Rice Combo", "Tangy tamarind rice with cooling curd rice", "₹130", { ingredients: "Rice, tamarind, peanuts, curd", allergens: "Peanuts, dairy" }),
      it("Rasam Rice Bowl", "Peppery rasam with rice and a papad", "₹100", { ingredients: "Rice, tomato, tamarind, pepper, cumin" }),
    ],
    hoursTitle: "Meals Timings",
    hours: [
      { day: "Lunch Meals", time: "12:00 PM – 3:30 PM" },
      { day: "Dinner Meals", time: "7:00 PM – 10:00 PM" },
      { day: "Weekend Sadhya", time: "Sat & Sun, seats by booking" },
    ],
  }),
  "south-indian:nonveg": base({
    pageTitle: "Fiery Chettinad & Coastal Seafood",
    badgeText: "🍗 Chettinad Spice · Fresh Catch Daily",
    subtitle: "Hand-ground masalas, pepper-heavy Chettinad curries and fresh coastal seafood.",
    spotlightTag: "Chef's Pick", spotlightTitle: "Chettinad Pepper Chicken",
    spotlightDesc: "Slow-cooked with freshly roasted and ground masalas.",
    spotlightInfo: "Served with parotta or rice", spotlightAction: "Order Now →",
    welcome: "Welcome — our masalas are roasted and ground in-house, and our seafood arrives fresh each morning. Come with an appetite for real spice.",
    menuTitle: "Chettinad & Seafood", itemLabel: "dish",
    menuItems: [
      nv("Chettinad Pepper Chicken", "Bold, peppery dry curry with roasted spices", "₹280", { tag: "Signature", ingredients: "Chicken, black pepper, fennel, curry leaves, shallots", allergens: "None of the top allergens" }),
      nv("Madurai Mutton Kola Urundai", "Spiced mutton meatballs, deep fried", "₹320", { ingredients: "Minced mutton, coconut, fennel, chilli", allergens: "None of the top allergens" }),
      nv("Andhra Fish Fry", "Fresh fish marinated in red chilli and pan-fried", "₹350", { tag: "Fresh catch", ingredients: "Fish, red chilli, ginger, garlic, lemon", allergens: "Fish" }),
      nv("Prawn Masala", "Prawns in a tangy onion-tomato coconut gravy", "₹380", { ingredients: "Prawns, onion, tomato, coconut, curry leaves", allergens: "Shellfish" }),
      nv("Kerala Parotta (2 pcs)", "Flaky layered parotta to go with any curry", "₹60", { ingredients: "Maida, oil, water", allergens: "Gluten, eggs" }),
      nv("Chicken 65", "Crisp, spicy fried chicken with curry leaves", "₹260", { tag: "Bestseller", ingredients: "Chicken, chilli, curry leaves, ginger, garlic" }),
      nv("Chettinad Egg Curry", "Boiled eggs in a roasted-spice Chettinad gravy", "₹200", { ingredients: "Eggs, coconut, fennel, pepper", allergens: "Eggs" }),
      nv("Fish Curry Meals", "Tangy fish curry with rice, poriyal and papad", "₹320", { ingredients: "Fish, tamarind, coconut, spices", allergens: "Fish" }),
      nv("Mutton Chukka", "Dry-roasted mutton with pepper and shallots", "₹420", { tag: "Chef's pick", ingredients: "Mutton, pepper, shallots, curry leaves" }),
      nv("Pepper Prawn Fry", "Prawns tossed in crushed pepper and curry leaves", "₹390", { ingredients: "Prawns, pepper, curry leaves, garlic", allergens: "Shellfish" }),
    ],
    hoursTitle: "Kitchen Timings",
    hours: [
      { day: "Lunch", time: "12:00 PM – 3:30 PM" },
      { day: "Dinner", time: "7:00 PM – 11:00 PM" },
      { day: "Seafood Specials", time: "Fri – Sun, while stock lasts" },
    ],
  }),
  "south-indian:coffee": base({
    pageTitle: "Filter Kaapi & Traditional Sweets",
    badgeText: "☕ Decoction Brewed Fresh · Ghee Sweets",
    subtitle: "Strong South Indian filter coffee, served in the classic tumbler and davara, with sweets made in pure ghee.",
    spotlightTag: "Morning Ritual", spotlightTitle: "Degree Filter Kaapi",
    spotlightDesc: "Freshly brewed decoction with frothy hot milk.",
    spotlightInfo: "Served all day", spotlightAction: "Order Kaapi →",
    welcome: "Welcome — our decoction is brewed slowly, every hour, from freshly roasted beans. Have it with a Mysore pak or a hot bajji and let the day begin.",
    menuTitle: "Coffee & Sweets", itemLabel: "item",
    menuItems: [
      it("Degree Filter Kaapi", "Strong decoction with fresh, frothy milk", "₹40", { tag: "Signature", ingredients: "Coffee-chicory decoction, milk, sugar", allergens: "Dairy" }),
      it("Cold Filter Coffee", "Chilled filter coffee with a cream cap", "₹90", { ingredients: "Decoction, milk, sugar, cream", allergens: "Dairy" }),
      it("Mysore Pak (250 g)", "Melt-in-the-mouth besan sweet made with pure ghee", "₹260", { weight: "250 g", shelfLife: "10 days", ingredients: "Besan, ghee, sugar", allergens: "Dairy", storage: "Airtight box" }),
      it("Badam Halwa (250 g)", "Slow-cooked almond halwa with saffron", "₹380", { weight: "250 g", shelfLife: "7 days", ingredients: "Almonds, ghee, sugar, saffron", allergens: "Tree nuts, dairy", storage: "Refrigerate" }),
      it("Onion Bajji (6 pcs)", "Crisp evening snack with coconut chutney", "₹80", { ingredients: "Onion, besan, rice flour, spices" }),
      it("Filter Coffee Powder (250 g)", "Freshly roasted coffee-chicory blend to brew at home", "₹180", { weight: "250 g", shelfLife: "60 days", ingredients: "Coffee, chicory", storage: "Airtight tin" }),
      it("Jaggery Filter Coffee", "Filter kaapi sweetened with palm jaggery", "₹50", { ingredients: "Decoction, milk, jaggery", allergens: "Dairy" }),
      it("Kesari Bath", "Semolina sweet with saffron, ghee and cashew", "₹70", { ingredients: "Semolina, ghee, sugar, saffron, cashew", allergens: "Gluten, dairy, tree nuts" }),
      it("Adhirasam (6 pcs)", "Traditional jaggery and rice-flour sweet", "₹150", { weight: "6 pcs", shelfLife: "5 days", ingredients: "Rice flour, jaggery, cardamom" }),
      it("Elaichi Tea", "Cardamom-scented milk tea", "₹35", { ingredients: "Tea, milk, cardamom, sugar", allergens: "Dairy" }),
    ],
    hoursTitle: "Café Timings",
    hours: [
      { day: "Morning Kaapi", time: "6:00 AM – 11:00 AM" },
      { day: "Evening Snacks", time: "4:00 PM – 8:00 PM" },
      { day: "Sweets Counter", time: "9:00 AM – 9:00 PM" },
    ],
  }),

  // ───────────── North Indian ─────────────
  "north-indian:tandoor": base({
    pageTitle: "Smoky Tandoor & Sizzling Kebabs",
    badgeText: "🍢 Charcoal-Grilled · Marinated Overnight",
    subtitle: "Kebabs, tikkas and tandoori breads straight from the clay oven.",
    spotlightTag: "From the Tandoor", spotlightTitle: "Murgh Malai Tikka",
    spotlightDesc: "Creamy, mildly spiced chicken grilled over charcoal.",
    spotlightInfo: "Dinner from 6:30 PM", spotlightAction: "Reserve a Table →",
    welcome: "Welcome — our meats and paneer are marinated overnight and cooked in a clay tandoor over charcoal. Nothing beats the smoke of a fresh kebab.",
    menuTitle: "Tandoor & Kebabs", itemLabel: "kebab",
    menuItems: [
      nv("Murgh Malai Tikka", "Creamy cardamom-scented chicken tikka", "₹380", { tag: "Signature", ingredients: "Chicken, cream, cheese, cardamom, white pepper", allergens: "Dairy" }),
      nv("Mutton Seekh Kebab", "Minced mutton skewers with mint and spices", "₹460", { ingredients: "Minced mutton, onion, mint, spices", allergens: "None of the top allergens" }),
      it("Paneer Tikka", "Marinated paneer, peppers and onions grilled in the tandoor", "₹320", { tag: "Vegetarian favourite", ingredients: "Paneer, yoghurt, peppers, spices", allergens: "Dairy" }),
      it("Hara Bhara Kebab", "Spinach and green pea kebabs, pan-seared", "₹260", { ingredients: "Spinach, peas, potato, spices", allergens: "None of the top allergens" }),
      it("Butter Naan / Tandoori Roti", "Fresh from the tandoor", "₹50", { ingredients: "Flour, butter, yoghurt", allergens: "Gluten, dairy" }),
      nv("Tandoori Chicken (Half)", "Classic red tandoori chicken, smoky and juicy", "₹340", { tag: "Bestseller", ingredients: "Chicken, yoghurt, Kashmiri chilli, spices", allergens: "Dairy" }),
      nv("Afghani Chicken Tikka", "Mild, creamy tikka finished in the tandoor", "₹360", { ingredients: "Chicken, cream, cashew, white pepper", allergens: "Dairy, tree nuts" }),
      nv("Fish Amritsari", "Gram-flour battered fish, fried crisp", "₹400", { ingredients: "Fish, gram flour, ajwain, chilli", allergens: "Fish" }),
      it("Soya Chaap Tikka", "Smoky soya chaap in a spiced yoghurt marinade", "₹260", { ingredients: "Soya chaap, yoghurt, spices", allergens: "Soy, dairy" }),
      it("Tandoori Aloo", "Stuffed baby potatoes grilled in the tandoor", "₹220", { ingredients: "Potato, paneer, cashew, spices", allergens: "Dairy, tree nuts" }),
      it("Achari Paneer Tikka", "Paneer in a tangy pickle-spice marinade", "₹330", { ingredients: "Paneer, mustard oil, pickle spices", allergens: "Dairy" }),
    ],
    hoursTitle: "Restaurant Timings",
    hours: [
      { day: "Lunch", time: "12:00 PM – 3:30 PM" },
      { day: "Dinner", time: "6:30 PM – 11:30 PM" },
      { day: "Group Bookings", time: "Call ahead for parties of 8+" },
    ],
  }),
  "north-indian:curries": base({
    pageTitle: "Rich, Slow-Cooked Curries & Gravies",
    badgeText: "🍛 Butter, Cream & Real Spice",
    subtitle: "Restaurant-style gravies simmered slowly for depth, from classic butter chicken to dal makhani.",
    spotlightTag: "House Favourite", spotlightTitle: "Dal Makhani",
    spotlightDesc: "Black lentils simmered overnight with butter and cream.",
    spotlightInfo: "Best with butter naan", spotlightAction: "Order Now →",
    welcome: "Welcome — our gravies are built from slow-cooked onion-tomato bases and finished with butter and cream. Pair them with fresh naan and rice.",
    menuTitle: "Curries & Gravies", itemLabel: "curry",
    menuItems: [
      nv("Butter Chicken", "Tandoori chicken in a velvety tomato-butter gravy", "₹360", { tag: "Bestseller", ingredients: "Chicken, tomato, butter, cream, fenugreek", allergens: "Dairy" }),
      nv("Rogan Josh", "Slow-cooked mutton in a Kashmiri-style gravy", "₹450", { ingredients: "Mutton, Kashmiri chilli, yoghurt, whole spices", allergens: "Dairy" }),
      it("Paneer Butter Masala", "Soft paneer in a rich, mildly sweet tomato gravy", "₹320", { ingredients: "Paneer, tomato, butter, cream, cashew", allergens: "Dairy, tree nuts" }),
      it("Dal Makhani", "Black lentils and kidney beans simmered overnight", "₹260", { tag: "Signature", ingredients: "Black lentils, rajma, butter, cream", allergens: "Dairy" }),
      it("Chole Bhature", "Spiced chickpeas with two fluffy bhature", "₹200", { ingredients: "Chickpeas, tea, spices, maida", allergens: "Gluten, dairy" }),
      it("Palak Paneer", "Paneer cubes in a smooth spinach gravy", "₹300", { ingredients: "Paneer, spinach, cream, garlic", allergens: "Dairy" }),
      nv("Kadai Chicken", "Chicken in a peppery tomato-capsicum masala", "₹350", { ingredients: "Chicken, capsicum, tomato, kadai masala" }),
      it("Mutter Paneer", "Peas and paneer in a home-style gravy", "₹290", { ingredients: "Paneer, peas, tomato, onion", allergens: "Dairy" }),
      nv("Egg Curry", "Boiled eggs in a spicy onion-tomato gravy", "₹230", { ingredients: "Eggs, onion, tomato, spices", allergens: "Eggs" }),
      it("Aloo Gobi", "Dry-cooked potato and cauliflower with cumin", "₹220", { ingredients: "Potato, cauliflower, turmeric, cumin" }),
    ],
    hoursTitle: "Kitchen Timings",
    hours: [
      { day: "Lunch", time: "12:00 PM – 3:30 PM" },
      { day: "Dinner", time: "6:30 PM – 11:30 PM" },
      { day: "Home Delivery", time: "12:00 PM – 10:30 PM" },
    ],
  }),
  "north-indian:biryani": base({
    pageTitle: "Dum Biryani, Sealed and Slow-Cooked",
    badgeText: "🍚 Long-Grain Basmati · Cooked On Dum",
    subtitle: "Fragrant biryanis and pulao, layered and slow-cooked in a sealed handi.",
    spotlightTag: "Signature", spotlightTitle: "Hyderabadi Chicken Dum Biryani",
    spotlightDesc: "Layered with saffron rice, fried onions and mint.",
    spotlightInfo: "Served with raita and salan", spotlightAction: "Order Biryani →",
    welcome: "Welcome — we seal every handi with dough and cook it slowly on dum so the rice and meat share every aroma. Open the lid and see for yourself.",
    menuTitle: "Biryani & Rice", itemLabel: "biryani",
    menuItems: [
      nv("Chicken Dum Biryani", "Layered basmati and marinated chicken, sealed and slow-cooked", "₹340", { tag: "Bestseller", ingredients: "Basmati, chicken, saffron, fried onion, yoghurt, whole spices", allergens: "Dairy" }),
      nv("Mutton Dum Biryani", "Tender mutton on fragrant saffron rice", "₹460", { ingredients: "Basmati, mutton, saffron, mint, spices", allergens: "Dairy" }),
      it("Paneer Dum Biryani", "Spiced paneer layered with basmati rice", "₹300", { ingredients: "Basmati, paneer, yoghurt, saffron, mint", allergens: "Dairy" }),
      it("Veg Dum Biryani", "Seasonal vegetables slow-cooked with rice", "₹260", { ingredients: "Basmati, vegetables, saffron, fried onion", allergens: "Dairy" }),
      it("Mirchi Salan & Raita Combo", "Classic biryani side dishes", "₹90", { ingredients: "Chillies, peanuts, sesame, yoghurt", allergens: "Peanuts, sesame, dairy" }),
      nv("Egg Biryani", "Boiled eggs layered with masala rice", "₹240", { ingredients: "Basmati, eggs, fried onion, mint", allergens: "Eggs, dairy" }),
      it("Hyderabadi Veg Pulao", "Fragrant rice with vegetables and whole spices", "₹230", { ingredients: "Basmati, vegetables, whole spices" }),
      it("Kashmiri Pulao", "Sweet, mild pulao with dry fruits", "₹250", { ingredients: "Basmati, saffron, almonds, raisins, ghee", allergens: "Tree nuts, dairy" }),
      it("Jeera Rice", "Cumin-tempered basmati rice", "₹140", { ingredients: "Basmati, cumin, ghee", allergens: "Dairy" }),
      nv("Prawn Biryani", "Spiced prawns slow-cooked with basmati", "₹420", { ingredients: "Basmati, prawns, saffron, mint", allergens: "Shellfish, dairy" }),
    ],
    hoursTitle: "Biryani Timings",
    hours: [
      { day: "Lunch Biryani", time: "12:00 PM – 3:30 PM" },
      { day: "Dinner Biryani", time: "6:30 PM – 11:30 PM" },
      { day: "Party Handi Orders", time: "Book 1 day in advance" },
    ],
  }),
  "north-indian:thali": base({
    pageTitle: "Full Thalis & Fresh Tandoori Breads",
    badgeText: "🫓 Complete Meal · Unlimited Rotis",
    subtitle: "A complete North Indian meal on one plate, with dal, sabzi, rice, raita and fresh breads.",
    spotlightTag: "Lunch Special", spotlightTitle: "Punjabi Veg Thali",
    spotlightDesc: "Dal, two sabzis, rice, raita, salad and dessert.",
    spotlightInfo: "12:00 PM – 3:30 PM", spotlightAction: "Order Thali →",
    welcome: "Welcome — pick a thali and enjoy a full meal with fresh rotis straight off the tawa. Everything on the plate is made in our kitchen each day.",
    menuTitle: "Thalis & Breads", itemLabel: "thali",
    menuItems: [
      it("Punjabi Veg Thali", "Dal, two sabzis, rice, raita, salad, roti and sweet", "₹260", { tag: "Bestseller", ingredients: "Lentils, seasonal vegetables, rice, yoghurt, flour", allergens: "Gluten, dairy" }),
      it("Paneer Special Thali", "Paneer curry, dal makhani, rice, naan, raita and sweet", "₹340", { ingredients: "Paneer, lentils, rice, flour, yoghurt", allergens: "Gluten, dairy" }),
      nv("Non-Veg Thali", "Butter chicken, dal, rice, naan, raita and sweet", "₹380", { ingredients: "Chicken, lentils, rice, flour, yoghurt", allergens: "Gluten, dairy" }),
      it("Assorted Breads Basket", "Naan, tandoori roti, lachha paratha and kulcha", "₹180", { ingredients: "Flour, butter, yoghurt", allergens: "Gluten, dairy" }),
      it("Gulab Jamun (2 pcs)", "Warm milk-solid dumplings in sugar syrup", "₹70", { ingredients: "Milk solids, sugar, cardamom", allergens: "Gluten, dairy" }),
      it("Rajma Chawal Thali", "Rajma, rice, roti, raita and salad", "₹200", { ingredients: "Kidney beans, rice, flour, yoghurt", allergens: "Gluten, dairy" }),
      it("Kadhi Pakoda Thali", "Tangy kadhi with pakoda, rice and roti", "₹210", { ingredients: "Yoghurt, gram flour, rice, flour", allergens: "Gluten, dairy" }),
      it("Mini Thali (Lunch Box)", "Dal, sabzi, rice and two rotis, packed to go", "₹170", { ingredients: "Lentils, vegetables, rice, flour", allergens: "Gluten" }),
      it("Sarson da Saag & Makki Roti", "Winter classic with white butter and jaggery", "₹260", { tag: "Seasonal", ingredients: "Mustard greens, maize flour, butter", allergens: "Dairy" }),
      it("Jain Thali", "Onion-garlic-free thali with dal, sabzi and sweet", "₹250", { ingredients: "Lentils, vegetables, rice, flour", allergens: "Gluten, dairy" }),
    ],
    hoursTitle: "Thali Timings",
    hours: [
      { day: "Lunch Thali", time: "12:00 PM – 3:30 PM" },
      { day: "Dinner Thali", time: "7:00 PM – 10:30 PM" },
      { day: "Corporate Lunch Boxes", time: "Order by 10:00 AM" },
    ],
  }),
};

export const getTypeContent = (templateId, typeId) =>
  typeId ? TYPE_TEMPLATE_CONTENT[`${templateId}:${typeId}`] || null : null;