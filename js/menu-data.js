/* ============================================================
   THE FUN FOOD — Menu Data
   All categories, items, prices, and metadata
   ============================================================ */

const MENU_DATA = {
  tea: {
    id: 'tea',
    name: 'Tea',
    icon: '🍵',
    color: '#D97706',
    bg: 'linear-gradient(135deg,#FEF3C7,#FDE68A)',
    items: [
      { id: 'tea1', name: 'Masala Chai',     price: 20, rating: 4.8, votes: 320, emoji: '☕', desc: 'Classic spiced Indian tea with ginger & cardamom', veg: true, popular: true  },
      { id: 'tea2', name: 'Ginger Tea',      price: 20, rating: 4.5, votes: 210, emoji: '🍵', desc: 'Fresh ginger brewed with aromatic tea leaves',       veg: true, popular: false },
      { id: 'tea3', name: 'Green Tea',       price: 30, rating: 4.3, votes: 180, emoji: '🍵', desc: 'Light and healthy green tea, antioxidant-rich',       veg: true, popular: false },
      { id: 'tea4', name: 'Lemon Tea',       price: 25, rating: 4.4, votes: 195, emoji: '🍋', desc: 'Refreshing tea with fresh lemon juice & honey',       veg: true, popular: false },
      { id: 'tea5', name: 'Elaichi Tea',     price: 25, rating: 4.6, votes: 240, emoji: '☕', desc: 'Cardamom-infused tea, aromatic and soothing',         veg: true, popular: true  },
    ]
  },
  coffee: {
    id: 'coffee',
    name: 'Hot Coffee',
    icon: '☕',
    color: '#78350F',
    bg: 'linear-gradient(135deg,#FEF3C7,#D97706)',
    items: [
      { id: 'cof1', name: 'Black Coffee',    price:  60, rating: 4.5, votes: 280, emoji: '☕', desc: 'Strong and bold, freshly brewed espresso',            veg: true, popular: false },
      { id: 'cof2', name: 'Cappuccino',      price:  90, rating: 4.8, votes: 520, emoji: '☕', desc: 'Espresso with steamed milk foam, Italian classic',    veg: true, popular: true  },
      { id: 'cof3', name: 'Cafe Latte',      price: 100, rating: 4.7, votes: 460, emoji: '🥛', desc: 'Espresso with creamy steamed milk',                   veg: true, popular: true  },
      { id: 'cof4', name: 'Cold Coffee',     price: 110, rating: 4.9, votes: 680, emoji: '🥤', desc: 'Chilled blended coffee with milk & ice cream',        veg: true, popular: true  },
      { id: 'cof5', name: 'Mocha',           price: 110, rating: 4.6, votes: 320, emoji: '🍫', desc: 'Espresso with chocolate sauce & steamed milk',        veg: true, popular: false },
      { id: 'cof6', name: 'Filter Coffee',   price:  50, rating: 4.7, votes: 380, emoji: '☕', desc: 'South Indian style decoction with hot milk',          veg: true, popular: false },
    ]
  },
  maggi: {
    id: 'maggi',
    name: 'Maggi',
    icon: '🍜',
    color: '#DC2626',
    bg: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
    items: [
      { id: 'mag1', name: 'Regular Maggi',   price:  40, rating: 4.5, votes: 850, emoji: '🍜', desc: 'Classic Maggi noodles with masala & veggies',         veg: true, popular: true  },
      { id: 'mag2', name: 'Masala Maggi',    price:  50, rating: 4.7, votes: 920, emoji: '🌶️', desc: 'Spicy Maggi with extra masala & chilli flakes',       veg: true, popular: true  },
      { id: 'mag3', name: 'Cheese Maggi',    price:  70, rating: 4.8, votes: 760, emoji: '🧀', desc: 'Creamy Maggi loaded with melted cheese',              veg: true, popular: true  },
      { id: 'mag4', name: 'Veg Maggi',       price:  60, rating: 4.4, votes: 540, emoji: '🥦', desc: 'Maggi tossed with fresh seasonal vegetables',         veg: true, popular: false },
      { id: 'mag5', name: 'Egg Maggi',       price:  65, rating: 4.6, votes: 620, emoji: '🥚', desc: 'Maggi with scrambled egg mixed in masala',            veg: false,popular: false },
    ]
  },
  bread: {
    id: 'bread',
    name: 'Garlic Bread',
    icon: '🥖',
    color: '#B45309',
    bg: 'linear-gradient(135deg,#FEF9C3,#FEF08A)',
    items: [
      { id: 'gb1', name: 'Garlic Bread',      price:  80, rating: 4.5, votes: 420, emoji: '🥖', desc: 'Toasted bread with garlic butter, herbs',             veg: true, popular: false },
      { id: 'gb2', name: 'Cheese Garlic Bread',price: 120, rating: 4.8, votes: 680, emoji: '🧀', desc: 'Garlic bread loaded with mozzarella cheese',         veg: true, popular: true  },
      { id: 'gb3', name: 'Garlic Bread + Dip', price: 100, rating: 4.6, votes: 380, emoji: '🍞', desc: 'Garlic bread with creamy cheese dip',                veg: true, popular: false },
      { id: 'gb4', name: 'Stuffed Garlic Bread',price:150, rating: 4.7, votes: 280, emoji: '🫓', desc: 'Bread stuffed with corn, cheese & peppers',          veg: true, popular: false },
    ]
  },
  sandwich: {
    id: 'sandwich',
    name: 'Sandwich',
    icon: '🥪',
    color: '#16A34A',
    bg: 'linear-gradient(135deg,#DCFCE7,#BBF7D0)',
    items: [
      { id: 'sw1', name: 'Veg Sandwich',      price:  70, rating: 4.3, votes: 380, emoji: '🥪', desc: 'Fresh veggies in bread with mint chutney',           veg: true, popular: false },
      { id: 'sw2', name: 'Grilled Sandwich',  price: 100, rating: 4.7, votes: 620, emoji: '🥪', desc: 'Grilled to perfection with cheese & veggies',        veg: true, popular: true  },
      { id: 'sw3', name: 'Club Sandwich',     price: 130, rating: 4.6, votes: 480, emoji: '🥪', desc: '3-layered sandwich with egg, cheese, veggies',       veg: false,popular: false },
      { id: 'sw4', name: 'Cheese Sandwich',   price: 120, rating: 4.8, votes: 540, emoji: '🧀', desc: 'Double cheese loaded grilled sandwich',              veg: true, popular: true  },
      { id: 'sw5', name: 'Paneer Sandwich',   price: 140, rating: 4.5, votes: 360, emoji: '🥙', desc: 'Spiced paneer with bell peppers & cheese',           veg: true, popular: false },
    ]
  },
  pizza: {
    id: 'pizza',
    name: 'Pizza',
    icon: '🍕',
    color: '#EF4444',
    bg: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
    items: [
      { id: 'piz1', name: 'Margherita (7")',   price: 150, rating: 4.6, votes: 720, emoji: '🍕', desc: 'Classic tomato sauce & fresh mozzarella',            veg: true, popular: true  },
      { id: 'piz2', name: 'Veg Supreme (7")',  price: 200, rating: 4.7, votes: 580, emoji: '🍕', desc: 'Loaded with colorful veggies & cheese',              veg: true, popular: true  },
      { id: 'piz3', name: 'Veg Supreme (12")', price: 350, rating: 4.7, votes: 280, emoji: '🍕', desc: 'Large veg pizza, perfect for sharing',               veg: true, popular: false },
      { id: 'piz4', name: 'Paneer Tikka (7")', price: 220, rating: 4.8, votes: 620, emoji: '🍕', desc: 'Tandoori paneer with green peppers & onion',         veg: true, popular: true  },
      { id: 'piz5', name: 'BBQ Chicken (7")',  price: 270, rating: 4.9, votes: 480, emoji: '🍕', desc: 'Smoky BBQ chicken with onions & jalapeños',          veg: false,popular: true  },
      { id: 'piz6', name: 'Farm Fresh (7")',   price: 190, rating: 4.5, votes: 340, emoji: '🍕', desc: 'Corn, capsicum & mushroom on tomato base',           veg: true, popular: false },
    ]
  },
  rice: {
    id: 'rice',
    name: 'Fried Rice',
    icon: '🍚',
    color: '#F59E0B',
    bg: 'linear-gradient(135deg,#FEF3C7,#FDE68A)',
    items: [
      { id: 'ri1', name: 'Veg Fried Rice',    price: 100, rating: 4.4, votes: 680, emoji: '🍚', desc: 'Wok-tossed rice with fresh vegetables',               veg: true, popular: false },
      { id: 'ri2', name: 'Egg Fried Rice',    price: 130, rating: 4.6, votes: 820, emoji: '🍳', desc: 'Classic fried rice with scrambled eggs',              veg: false,popular: true  },
      { id: 'ri3', name: 'Chicken Fried Rice',price: 170, rating: 4.8, votes: 960, emoji: '🍗', desc: 'Tender chicken pieces in smoky fried rice',           veg: false,popular: true  },
      { id: 'ri4', name: 'Paneer Fried Rice', price: 150, rating: 4.5, votes: 580, emoji: '🧀', desc: 'Fried rice with spiced paneer cubes',                 veg: true, popular: false },
      { id: 'ri5', name: 'Mixed Fried Rice',  price: 180, rating: 4.7, votes: 480, emoji: '🥘', desc: 'Egg, veg & paneer combination fried rice',            veg: false,popular: false },
    ]
  },
  pasta: {
    id: 'pasta',
    name: 'Pasta',
    icon: '🍝',
    color: '#7C3AED',
    bg: 'linear-gradient(135deg,#EDE9FE,#DDD6FE)',
    items: [
      { id: 'pa1', name: 'Arrabbiata',        price: 120, rating: 4.5, votes: 380, emoji: '🍝', desc: 'Penne in spicy red tomato sauce with garlic',        veg: true, popular: false },
      { id: 'pa2', name: 'White Sauce Pasta', price: 150, rating: 4.7, votes: 520, emoji: '🍝', desc: 'Creamy béchamel sauce with herbs & veggies',         veg: true, popular: true  },
      { id: 'pa3', name: 'Pink Sauce Pasta',  price: 160, rating: 4.8, votes: 620, emoji: '🍝', desc: 'Blend of red & white sauce, rich and creamy',        veg: true, popular: true  },
      { id: 'pa4', name: 'Mac & Cheese',      price: 140, rating: 4.6, votes: 460, emoji: '🧀', desc: 'Elbow macaroni in rich cheddar cheese sauce',        veg: true, popular: false },
      { id: 'pa5', name: 'Chicken Pasta',     price: 190, rating: 4.7, votes: 380, emoji: '🍗', desc: 'Grilled chicken in creamy red sauce',                veg: false,popular: false },
    ]
  },
  burger: {
    id: 'burger',
    name: 'Burger',
    icon: '🍔',
    color: '#FF4500',
    bg: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
    items: [
      { id: 'bu1', name: 'Veg Burger',        price: 100, rating: 4.4, votes: 520, emoji: '🍔', desc: 'Crispy veg patty with fresh veggies & sauce',        veg: true, popular: false },
      { id: 'bu2', name: 'Aloo Tikki Burger', price: 120, rating: 4.6, votes: 680, emoji: '🍔', desc: 'Spiced potato patty with mint chutney',              veg: true, popular: true  },
      { id: 'bu3', name: 'Cheese Burger',     price: 150, rating: 4.7, votes: 820, emoji: '🍔', desc: 'Double cheese with crispy lettuce & tomato',         veg: true, popular: true  },
      { id: 'bu4', name: 'Paneer Burger',     price: 170, rating: 4.8, votes: 560, emoji: '🍔', desc: 'Spiced grilled paneer with jalapeños & sauce',       veg: true, popular: false },
      { id: 'bu5', name: 'Chicken Burger',    price: 180, rating: 4.7, votes: 740, emoji: '🍔', desc: 'Juicy grilled chicken with coleslaw & mayo',         veg: false,popular: true  },
      { id: 'bu6', name: 'Crispy Chicken',    price: 200, rating: 4.9, votes: 920, emoji: '🍔', desc: 'Crunchy fried chicken with special house sauce',     veg: false,popular: true  },
      { id: 'bu7', name: 'Double Patty',      price: 250, rating: 4.8, votes: 380, emoji: '🍔', desc: 'Two beef-style patties, double cheese, extra sauce', veg: false,popular: false },
    ]
  }
};

// Flatten all items
const ALL_ITEMS = Object.values(MENU_DATA).flatMap(cat =>
  cat.items.map(item => ({ ...item, category: cat.id, categoryName: cat.name, catIcon: cat.icon, catBg: cat.bg, catColor: cat.color }))
);

// Get popular items
const POPULAR_ITEMS = ALL_ITEMS.filter(i => i.popular).slice(0, 8);

// Restaurant info
const RESTAURANT_INFO = {
  name: 'The Fun Food',
  tagline: 'Fast • Fresh • Fun',
  address: '123, MG Road, Near City Center Mall, Pune, Maharashtra 411001',
  phone: '+91 98765 43210',
  whatsapp: '+919876543210',
  email: 'hello@thefunfood.in',
  hours: 'Mon–Sun: 9:00 AM – 11:00 PM',
  deliveryTime: '20–35 mins',
  minOrder: 99,
  deliveryCharge: 30,
  freeDeliveryAbove: 299,
  upiId: 'funfood@upi',
  gstin: '27XXXXX0000X1ZX'
};
