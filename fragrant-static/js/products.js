// products.js - our product "database" (made-up fragrances).
// Orders are saved in the browser's localStorage by app.js.

const PRODUCTS = [
    { id: 1,  name: 'Midnight Cedar',    brand: 'Maison Verdane', category: 'Cologne',   price: 64.00,  stock: 25, color: '#3d2b1f', notes: 'cedar, black pepper, amber',       description: 'A dark, woody cologne for evenings out.' },
    { id: 2,  name: 'Salt & Smoke',      brand: 'Harbor & Pine',  category: 'Cologne',   price: 38.00,  stock: 40, color: '#4a6670', notes: 'sea salt, driftwood, smoke',        description: 'Fresh sea air with a little campfire.' },
    { id: 3,  name: 'Citrus Run',        brand: 'Harbor & Pine',  category: 'Cologne',   price: 29.00,  stock: 60, color: '#e0a526', notes: 'bergamot, grapefruit, mint',        description: 'Bright everyday scent, good for the gym or class.' },
    { id: 4,  name: 'Velvet Oud',        brand: 'Atelier Noor',   category: 'Cologne',   price: 189.00, stock: 8,  color: '#5b1a2b', notes: 'oud, saffron, rose',                description: 'Our most exotic bottle. Rich, deep and long lasting.' },
    { id: 5,  name: 'Paper Moon',        brand: 'Luna Row',       category: 'Perfume',   price: 52.00,  stock: 30, color: '#c9b6d9', notes: 'iris, vanilla, white musk',         description: 'Soft and powdery with a sweet finish.' },
    { id: 6,  name: 'Fig Season',        brand: 'Maison Verdane', category: 'Perfume',   price: 71.00,  stock: 18, color: '#7a8f4e', notes: 'fig, coconut milk, sandalwood',     description: 'Green fig leaves and warm milk.' },
    { id: 7,  name: 'Rose Static',       brand: 'Luna Row',       category: 'Perfume',   price: 44.00,  stock: 35, color: '#d4607f', notes: 'rose, pink pepper, patchouli',      description: "A modern rose that is not your grandmother's." },
    { id: 8,  name: 'Golden Hour',       brand: 'Atelier Noor',   category: 'Perfume',   price: 135.00, stock: 10, color: '#d99a3e', notes: 'jasmine, amber, tonka bean',        description: 'Luxury floral amber with a lot of sillage.' },
    { id: 9,  name: 'Rainy Library',     brand: 'Wick & Wander',  category: 'Candle',    price: 22.00,  stock: 50, color: '#59606b', notes: 'paper, rain, cedar',                description: 'Smells like old books and a window cracked open.' },
    { id: 10, name: 'Pumpkin Porch',     brand: 'Wick & Wander',  category: 'Candle',    price: 19.00,  stock: 45, color: '#d2762b', notes: 'pumpkin, clove, cinnamon',          description: 'Fall in a jar. 40 hour burn time.' },
    { id: 11, name: 'Sunday Linen',      brand: 'Wick & Wander',  category: 'Candle',    price: 24.00,  stock: 38, color: '#e8e1d5', notes: 'cotton, lavender, musk',            description: 'Clean sheets, light cotton, soft musk.' },
    { id: 12, name: 'Desert Bloom Oil',  brand: 'Dune Co.',       category: 'Body Oil',  price: 27.00,  stock: 28, color: '#c9815a', notes: 'prickly pear, jojoba, neroli',      description: 'Lightweight body oil that leaves a soft glow.' },
    { id: 13, name: 'Cocoa Skin Oil',    brand: 'Dune Co.',       category: 'Body Oil',  price: 25.00,  stock: 22, color: '#6b4430', notes: 'cocoa, vanilla, almond',            description: 'Warm chocolatey oil for dry skin.' },
    { id: 14, name: 'Glacier Stick',     brand: 'Harbor & Pine',  category: 'Deodorant', price: 9.50,   stock: 80, color: '#8fc3d1', notes: 'eucalyptus, mint, cedar',           description: 'Aluminum-free deodorant, cool and clean.' },
    { id: 15, name: 'Oat & Honey Lotion',brand: 'Dune Co.',       category: 'Lotion',    price: 14.00,  stock: 55, color: '#e3c27a', notes: 'oat, honey, vanilla',               description: 'Everyday lotion that absorbs fast.' },
    { id: 16, name: 'Cedar Shampoo',     brand: 'Maison Verdane', category: 'Shampoo',   price: 16.00,  stock: 42, color: '#6e4b32', notes: 'cedar, bergamot, amber',            description: 'Scented shampoo that matches our Midnight Cedar cologne.' }
];

const PLANS = [
    { id: 1, name: 'Basic Plan',   price: 14.99, description: 'One 8 ml sample vial of a fragrance picked for you every month.' },
    { id: 2, name: 'Premium Plan', price: 19.99, description: 'A larger 15 ml sample every month, plus first pick of new and exotic arrivals.' }
];
