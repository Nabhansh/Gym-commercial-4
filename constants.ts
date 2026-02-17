import { Product, Review } from './types';

// AUTH SETTINGS
// Use this email to login as Admin (OTP will be logged to console)
export const ADMIN_EMAIL = "admin@dynamicgym.com"; 

// GEMINI MODELS
export const TEXT_MODEL = 'gemini-2.0-flash';
export const IMAGE_MODEL = 'gemini-2.0-flash-preview-image-generation';
export const TTS_MODEL = 'gemini-2.5-flash-preview-tts';
export const CHAT_MODEL = 'gemini-2.0-flash';

// VOICES
export const VOICES = [
  { id: 'Puck', name: 'Puck' },
  { id: 'Charon', name: 'Charon' },
  { id: 'Kore', name: 'Kore' },
  { id: 'Fenrir', name: 'Fenrir' },
  { id: 'Aoede', name: 'Aoede' },
];

export const DEFAULT_VOICE = 'Puck';

export const PRODUCTS: Product[] = [
  {
    id: 1001,
    name: "Adjustable Dumbbell Set",
    description: "Premium quality adjustable dumbbells with quick-change weight plates (5-25kg).",
    price: 4999,
    originalPrice: 6499,
    category: "Equipment",
    featured: true,
    imageUrl: "https://images.pexels.com/photos/10518845/pexels-photo-10518845.jpeg?auto=compress&cs=tinysrgb&h=350"
  },
  {
    id: 1002,
    name: "Hex Dumbbell Set",
    description: "Professional grade hex dumbbells with anti-roll design (2.5kg-20kg).",
    price: 8999,
    originalPrice: 11999,
    category: "Equipment",
    featured: true,
    imageUrl: "https://images.pexels.com/photos/11433027/pexels-photo-11433027.jpeg?auto=compress&cs=tinysrgb&h=350"
  },
  {
    id: 1005,
    name: "Olympic Barbell (20kg)",
    description: "Professional 7-foot Olympic barbell with rotating sleeves. Chrome finish.",
    price: 5999,
    originalPrice: 7999,
    category: "Equipment",
    featured: true,
    imageUrl: "https://images.pexels.com/photos/5209197/pexels-photo-5209197.jpeg?auto=compress&cs=tinysrgb&h=350"
  },
  {
    id: 1008,
    name: "Adjustable Weight Bench",
    description: "Multi-position weight bench with 7 back positions and 3 seat positions.",
    price: 7999,
    originalPrice: 9999,
    category: "Equipment",
    featured: true,
    imageUrl: "https://images.pexels.com/photos/10551484/pexels-photo-10551484.jpeg?auto=compress&cs=tinysrgb&h=350"
  },
  {
    id: 5001,
    name: "Whey Protein Isolate",
    description: "Premium whey protein isolate with 90% protein content. Chocolate flavor.",
    price: 2499,
    originalPrice: 2999,
    category: "Supplements",
    featured: true,
    imageUrl: "https://images.pexels.com/photos/13779103/pexels-photo-13779103.jpeg?auto=compress&cs=tinysrgb&h=350"
  },
  {
    id: 6002,
    name: "Pre-Workout Formula",
    description: "Advanced pre-workout with caffeine, beta-alanine, and citrulline.",
    price: 1799,
    originalPrice: 2299,
    category: "Supplements",
    featured: true,
    imageUrl: "https://images.pexels.com/photos/6475108/pexels-photo-6475108.jpeg?auto=compress&cs=tinysrgb&h=350"
  },
  {
    id: 2002,
    name: "Resistance Bands Set",
    description: "Premium latex resistance bands with 5 resistance levels.",
    price: 1299,
    originalPrice: 1799,
    category: "Accessories",
    featured: false,
    imageUrl: "https://images.pexels.com/photos/8436147/pexels-photo-8436147.jpeg?auto=compress&cs=tinysrgb&h=350"
  },
  {
    id: 4004,
    name: "Gym Bag (45L)",
    description: "Spacious gym duffel bag with separate shoe compartment.",
    price: 1499,
    originalPrice: 1999,
    category: "Accessories",
    featured: false,
    imageUrl: "https://images.pexels.com/photos/8436544/pexels-photo-8436544.jpeg?auto=compress&cs=tinysrgb&h=350"
  }
];

export const MOCK_REVIEWS: Review[] = [
  {
    id: '1001-1',
    productId: 1001,
    userEmail: 'alex@example.com',
    userName: 'Alex M.',
    rating: 5,
    comment: "These adjustable dumbbells are a lifesaver for my small apartment. Mechanism is smooth.",
    timestamp: Date.now() - 100000000
  },
  {
    id: '1001-2',
    productId: 1001,
    userEmail: 'sarah.fit@example.com',
    userName: 'Sarah K.',
    rating: 4,
    comment: "Great build quality. The grip is a bit aggressive but works well with gloves.",
    timestamp: Date.now() - 200000000
  },
  {
    id: '1002-1',
    productId: 1002,
    userEmail: 'gymrat99@example.com',
    rating: 5,
    comment: "Solid rubber coating, no smell. Perfect for drop sets.",
    timestamp: Date.now() - 50000000
  },
  {
    id: '1005-1',
    productId: 1005,
    userEmail: 'powerlifter@example.com',
    rating: 5,
    comment: "Spin is buttery smooth on the sleeves. Knurling is just right.",
    timestamp: Date.now() - 150000000
  },
  {
    id: '1005-2',
    productId: 1005,
    userEmail: 'john.d@example.com',
    rating: 4,
    comment: "Good bar for the price. Chrome finish looks premium.",
    timestamp: Date.now() - 300000000
  },
  {
    id: '1008-1',
    productId: 1008,
    userEmail: 'mike.s@example.com',
    rating: 5,
    comment: "Very stable even with heavy loads. Assembly was easy.",
    timestamp: Date.now() - 80000000
  },
  {
    id: '5001-1',
    productId: 5001,
    userEmail: 'lisa.w@example.com',
    rating: 5,
    comment: "Best tasting whey I've tried. Mixes instantly without clumps.",
    timestamp: Date.now() - 40000000
  },
  {
    id: '5001-2',
    productId: 5001,
    userEmail: 'david.b@example.com',
    rating: 4,
    comment: "Good protein content, slight aftertaste but acceptable.",
    timestamp: Date.now() - 120000000
  },
  {
    id: '5001-3',
    productId: 5001,
    userEmail: 'emily.r@example.com',
    rating: 5,
    comment: "Results are visible after 2 weeks. Highly recommend.",
    timestamp: Date.now() - 250000000
  },
  {
    id: '6002-1',
    productId: 6002,
    userEmail: 'beast.mode@example.com',
    rating: 5,
    comment: "Insane pump and focus! Not for beginners.",
    timestamp: Date.now() - 60000000
  },
  {
    id: '2002-1',
    productId: 2002,
    userEmail: 'yoga.fan@example.com',
    rating: 4,
    comment: "Good variety of resistance. Carrying bag is a nice touch.",
    timestamp: Date.now() - 180000000
  },
  {
    id: '4004-1',
    productId: 4004,
    userEmail: 'traveler@example.com',
    rating: 5,
    comment: "Fits my shoes, belt, towel and change of clothes easily. Looks sleek.",
    timestamp: Date.now() - 90000000
  }
];