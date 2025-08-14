/**
 * TypeScript interfaces matching the Prisma database models
 * These interfaces provide type safety for the Talk-Order system
 */

export interface Restaurant {
  id: string;
  name: string;
  settings: RestaurantSettings;
  createdAt: Date;
  updatedAt: Date;
  menus?: Menu[];
  orders?: Order[];
  sessions?: OrderSession[];
}

export interface RestaurantSettings {
  wakeWord: string;
  confidenceThreshold: number;
  autoConfirmHighConfidence: boolean;
  enableAudioLogging: boolean;
}

export interface Menu {
  id: string;
  restaurantId: string;
  name: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  restaurant?: Restaurant;
  categories?: Category[];
}

export interface Category {
  id: string;
  menuId: string;
  name: string;
  displayOrder: number;
  menu?: Menu;
  items?: MenuItem[];
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  price: number;
  inStock: boolean;
  aliases: string[];
  category?: Category;
  modifiers?: Modifier[];
  orderItems?: OrderItem[];
}

export interface Modifier {
  id: string;
  itemId: string;
  name: string;
  priceAdjustment: number;
  type: ModifierType;
  required: boolean;
  menuItem?: MenuItem;
}

export interface Order {
  id: string;
  restaurantId: string;
  sessionId: string | null;
  status: OrderStatus;
  totalAmount: number;
  specialInstructions: string[];
  audioLogUrl: string | null;
  transcript: string | null;
  createdAt: Date;
  completedAt: Date | null;
  restaurant?: Restaurant;
  session?: OrderSession;
  items?: OrderItem[];
  audioLogs?: AudioLog[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  modifications: Modification[];
  confidenceScore: number;
  originalTranscript: string | null;
  price: number;
  order?: Order;
  menuItem?: MenuItem;
}

export interface Modification {
  modifierId: string;
  type: ModifierType;
  value: string;
  priceAdjustment: number;
}

export interface OrderSession {
  id: string;
  restaurantId: string;
  staffMemberId: string | null;
  status: SessionStatus;
  audioStream: string | null;
  startedAt: Date;
  lastActivity: Date;
  restaurant?: Restaurant;
  orders?: Order[];
}

export interface AudioLog {
  id: string;
  orderId: string;
  audioUrl: string;
  transcript: string;
  duration: number;
  confidenceScores: Record<string, number>;
  createdAt: Date;
  order?: Order;
}

// Enums matching Prisma schema
export enum ModifierType {
  ADDITION = 'ADDITION',
  SUBSTITUTION = 'SUBSTITUTION',
  REMOVAL = 'REMOVAL',
  COOKING_STYLE = 'COOKING_STYLE'
}

export enum OrderStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  PENDING_REVIEW = 'PENDING_REVIEW',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum SessionStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED'
}

// Additional types for order processing
export interface ParsedOrder {
  items: OrderItem[];
  modifications: Modification[];
  specialInstructions: string[];
  ambiguousItems: AmbiguousItem[];
  totalConfidence: number;
}

export interface AmbiguousItem {
  originalText: string;
  possibleMatches: MenuItem[];
  confidence: number;
  needsClarification: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ConfidenceScore {
  itemId: string;
  score: number;
  factors: {
    nameMatch: number;
    contextMatch: number;
    modifierMatch: number;
  };
}

export type ConfidenceLevel = 'high' | 'medium' | 'low';

// Menu data structure for frontend consumption
export interface MenuData {
  id: string;
  name: string;
  categories: CategoryWithItems[];
}

export interface CategoryWithItems extends Category {
  items: MenuItemWithModifiers[];
}

export interface MenuItemWithModifiers extends MenuItem {
  modifiers: Modifier[];
}