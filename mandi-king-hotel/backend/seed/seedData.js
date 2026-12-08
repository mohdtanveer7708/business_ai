const MenuItem = require('../models/MenuItem');
const SpecialOffer = require('../models/SpecialOffer');
const Review = require('../models/Review');

const SAMPLE_MENU_ITEMS = [
  // 1. Chicken Mandi
  {
    name: 'Royal Arabian Chicken Mandi',
    category: 'Chicken Mandi',
    description: 'Slow-roasted spiced half chicken over fragrant saffron basmati rice with toasted almonds, raisins, and dakos chutney.',
    price: 340,
    image: '/images/chicken-mandi.jpg',
    badge: 'Chef Signature',
    isSample: true,
  },
  {
    name: 'Al-Faham Charcoal Chicken Mandi',
    category: 'Chicken Mandi',
    description: 'Smoky Arabian charcoal-grilled chicken paired with aromatic mandi rice and creamy garlic toum.',
    price: 380,
    image: '/images/bbq-chicken.jpg',
    badge: 'Bestseller',
    isSample: true,
  },
  {
    name: 'Peri-Peri Chicken Mandi',
    category: 'Chicken Mandi',
    description: 'Fiery peri-peri glazed grilled chicken served atop traditional saffron mandi rice.',
    price: 390,
    image: '/images/chicken-mandi.jpg',
    badge: 'Spicy',
    isSample: true,
  },

  // 2. Mutton Mandi
  {
    name: 'Shahi Mutton Laham Mandi',
    category: 'Mutton Mandi',
    description: 'Succulent slow-cooked lamb shank fall-off-the-bone tender on spiced Yemeni mandi rice with roasted cashews.',
    price: 540,
    image: '/images/mutton-mandi.jpg',
    badge: 'Royal Special',
    isSample: true,
  },
  {
    name: 'Mutton Madfoon Mandi',
    category: 'Mutton Mandi',
    description: 'Marinated mutton braised in traditional Arabian herbs and smoked with natural charcoal.',
    price: 580,
    image: '/images/mutton-mandi.jpg',
    badge: '',
    isSample: true,
  },

  // 3. Fish Mandi
  {
    name: 'Arabian Spiced Kingfish Mandi',
    category: 'Fish Mandi',
    description: 'Pan-seared kingfish marinated in turmeric, cumin, and lime served with saffron mandi rice.',
    price: 490,
    image: '/images/fish-mandi.jpg',
    badge: 'Fresh Catch',
    isSample: true,
  },
  {
    name: 'Grilled Hammour Fish Mandi',
    category: 'Fish Mandi',
    description: 'Charcoal-grilled whole spiced fillet with caramelized onions, raisins, and citrus mandi rice.',
    price: 520,
    image: '/images/fish-mandi.jpg',
    badge: '',
    isSample: true,
  },

  // 4. Biryani
  {
    name: 'Hyderabadi Chicken Dum Biryani',
    category: 'Biryani',
    description: 'Aged basmati rice layered with marinated chicken, saffron milk, fried onions, and fresh mint.',
    price: 290,
    image: '/images/biryani.jpg',
    badge: 'Popular',
    isSample: true,
  },
  {
    name: 'Nizami Mutton Dum Biryani',
    category: 'Biryani',
    description: 'Rich slow-cooked mutton dum biryani served with mirchi ka salan and cool burhani raita.',
    price: 390,
    image: '/images/biryani.jpg',
    badge: '',
    isSample: true,
  },

  // 5. BBQ & Grilled Items
  {
    name: 'Lebanese Shish Tawook Platter',
    category: 'BBQ & Grilled Items',
    description: 'Juicy yogurt-and-garlic marinated chicken skewers chargrilled over live embers with pita bread.',
    price: 320,
    image: '/images/bbq-chicken.jpg',
    badge: 'Smoky Grill',
    isSample: true,
  },
  {
    name: 'Royal Mixed Grill Platter',
    category: 'BBQ & Grilled Items',
    description: 'Assortment of chicken tikka, lamb seekh kebab, grilled wings, and garlic toum dip.',
    price: 680,
    image: '/images/bbq-chicken.jpg',
    badge: 'Sharing Platter',
    isSample: true,
  },

  // 6. Arabian Special Items
  {
    name: 'Majlis Family Mandi Thaal (Serves 4)',
    category: 'Arabian Special Items',
    description: 'Grand royal brass platter featuring Chicken Mandi, Mutton Mandi, Al-Faham pieces, and Arabian dips.',
    price: 1390,
    image: '/images/hero-mandi.jpg',
    badge: 'Family Feast',
    isSample: true,
  },
  {
    name: 'Traditional Chicken Kabsa',
    category: 'Arabian Special Items',
    description: 'Fragrant Saudi-style spiced rice simmered with tomato puree, black lime, and roasted chicken.',
    price: 360,
    image: '/images/chicken-mandi.jpg',
    badge: '',
    isSample: true,
  },

  // 7. Starters
  {
    name: 'Creamy Hummus with Warm Pita',
    category: 'Starters',
    description: 'Velvety chickpea tahini dip finished with extra virgin olive oil, paprika, and freshly baked pita.',
    price: 180,
    image: '/images/starters.jpg',
    badge: 'Veg Classic',
    isSample: true,
  },
  {
    name: 'Crispy Chicken Broasted Strips',
    category: 'Starters',
    description: 'Golden spiced Arabian-style crispy chicken tenders served with garlic dip and fries.',
    price: 240,
    image: '/images/starters.jpg',
    badge: '',
    isSample: true,
  },

  // 8. Beverages
  {
    name: 'Royal Saffron Badam Milk',
    category: 'Beverages',
    description: 'Chilled slow-simmered milk infused with Kashmiri saffron strands, crushed almonds, and cardamom.',
    price: 130,
    image: '/images/beverages.jpg',
    badge: 'House Favorite',
    isSample: true,
  },
  {
    name: 'Arabian Mint Lemon Cooler',
    category: 'Beverages',
    description: 'Refreshing crushed mint, zesty fresh lime, and chilled sparkling fizz.',
    price: 110,
    image: '/images/beverages.jpg',
    badge: '',
    isSample: true,
  },

  // 9. Desserts
  {
    name: 'Golden Pistachio Cheese Kunafa',
    category: 'Desserts',
    description: 'Crisp shredded kataifi pastry baked with molten sweet cheese, orange blossom syrup, and crushed pistachios.',
    price: 250,
    image: '/images/kunafa.jpg',
    badge: 'Must Try',
    isSample: true,
  },
  {
    name: 'Shahi Dates & Almond Pudding',
    category: 'Desserts',
    description: 'Warm caramelized Arabian date pudding topped with roasted almonds and vanilla cream.',
    price: 190,
    image: '/images/kunafa.jpg',
    badge: '',
    isSample: true,
  },
];

const SAMPLE_OFFERS = [
  {
    title: "Today's Royal Mandi Special",
    offerType: "Today's Special",
    description: 'Order any Chicken or Mutton Mandi platter and get a complimentary Mint Lemon Cooler.',
    discountText: 'FREE COOLER',
    promoCode: 'ROYALCOOL',
    priceText: 'Starting ₹340',
    isActive: true,
    isSample: true,
  },
  {
    title: 'Grand Family Majlis Combo (Serves 4)',
    offerType: 'Family Combo',
    description: 'Full Chicken Mandi + Al-Faham Half + 4 Beverages + Golden Cheese Kunafa for the whole family.',
    discountText: 'SAVE ₹320',
    promoCode: 'FAMILYFEAST',
    priceText: 'Combo ₹1,499',
    isActive: true,
    isSample: true,
  },
  {
    title: 'Weekend Arabian Feast Deal',
    offerType: 'Weekend Deal',
    description: 'Flat 15% off on all Mixed Grill Platters & Majlis Family Thaals every Friday to Sunday.',
    discountText: '15% OFF',
    promoCode: 'WEEKEND15',
    priceText: 'Fri – Sun',
    isActive: true,
    isSample: true,
  },
  {
    title: 'First Online Order Welcome Offer',
    offerType: 'Discount Banner',
    description: 'Enjoy instant ₹100 savings on WhatsApp orders above ₹799 placed directly from our website.',
    discountText: '₹100 OFF',
    promoCode: 'MANDI100',
    priceText: 'Min Order ₹799',
    isActive: true,
    isSample: true,
  },
];

const SAMPLE_REVIEWS = [
  {
    customerName: 'Mohammed Faizan',
    rating: 5,
    dishOrdered: 'Shahi Mutton Laham Mandi',
    comment: 'Authentic smoky flavor and the mutton melts right off the bone. Best Arabian dining spot in town for family dinners!',
    isSample: true,
  },
  {
    customerName: 'Sneha Reddy',
    rating: 5,
    dishOrdered: 'Majlis Family Mandi Thaal',
    comment: 'Loved the golden majlis ambiance and warm hospitality. The Kunafa and saffron badam milk at the end were unforgettable.',
    isSample: true,
  },
  {
    customerName: 'Arjun Nair',
    rating: 5,
    dishOrdered: 'Al-Faham Charcoal Chicken Mandi',
    comment: 'Super generous portions, aromatic saffron rice, and super quick WhatsApp ordering for weekend family get-togethers.',
    isSample: true,
  },
];

async function seedIfEmpty() {
  const menuCount = await MenuItem.countDocuments();
  if (menuCount === 0) {
    await MenuItem.insertMany(SAMPLE_MENU_ITEMS);
    console.log(`Seeded ${SAMPLE_MENU_ITEMS.length} editable sample menu items across 9 categories.`);
  }

  const offerCount = await SpecialOffer.countDocuments();
  if (offerCount === 0) {
    await SpecialOffer.insertMany(SAMPLE_OFFERS);
    console.log(`Seeded ${SAMPLE_OFFERS.length} editable sample special offers.`);
  }

  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0) {
    await Review.insertMany(SAMPLE_REVIEWS);
    console.log(`Seeded ${SAMPLE_REVIEWS.length} sample customer reviews.`);
  }
}

module.exports = { seedIfEmpty };
