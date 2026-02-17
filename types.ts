export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  featured?: boolean;
  imageUrl: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  date: number;
  items: CartItem[];
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered';
}

export interface User {
  email: string;
  name?: string;
  role: 'admin' | 'customer';
  isLoggedIn: boolean;
}

export interface AuthState {
  user: User | null;
  showLogin: boolean;
}

export interface Review {
  id: string;
  productId: number;
  userEmail: string;
  userName?: string;
  rating: number;
  comment: string;
  timestamp: number;
}

export interface StoryData {
  title: string;
  content: string;
  imagePrompt: string;
}

export interface GeneratedContent {
  story: StoryData;
  imageUrl: string;
  audioBuffer: AudioBuffer | null;
}

export enum AppState {
  IDLE = 'IDLE',
  GENERATING_TEXT = 'GENERATING_TEXT',
  GENERATING_MEDIA = 'GENERATING_MEDIA',
  SHOWING_RESULT = 'SHOWING_RESULT'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  groundingLinks?: { title: string; uri: string }[];
}