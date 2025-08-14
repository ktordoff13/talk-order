/**
 * API-specific types for the Talk-Order system
 * These types are used for API requests/responses and frontend consumption
 */

import { 
  Restaurant, 
  Menu, 
  Category, 
  MenuItem, 
  Modifier, 
  Order, 
  OrderItem, 
  OrderSession, 
  AudioLog,
  ModifierType,
  OrderStatus,
  SessionStatus,
  ConfidenceLevel,
  CategoryWithItems,
  MenuItemWithModifiers,
  MenuData,
  RestaurantSettings
} from './database.types';

// Re-export types that are used in controllers
export { CategoryWithItems, MenuItemWithModifiers } from './database.types';

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Menu-related API types
export interface MenuWithCategories extends Menu {
  categories: CategoryWithItems[];
}

// Order processing types
export interface CreateOrderRequest {
  restaurantId: string;
  sessionId?: string;
  transcript?: string;
}

export interface UpdateOrderRequest {
  status?: OrderStatus;
  items?: OrderItemInput[];
  specialInstructions?: string[];
  transcript?: string;
}

export interface OrderItemInput {
  menuItemId: string;
  quantity: number;
  modifications?: ModificationInput[];
  originalTranscript?: string;
}

export interface ModificationInput {
  modifierId: string;
  type: ModifierType;
  value: string;
  priceAdjustment: number;
}

// Voice processing types
export interface VoiceProcessingRequest {
  audioData: string; // Base64 encoded audio
  restaurantId: string;
  sessionId: string;
  menuContext?: MenuData;
}

export interface VoiceProcessingResponse {
  transcript: string;
  parsedOrder: ParsedOrderResponse;
  confidence: number;
  processingTime: number;
}

export interface ParsedOrderResponse {
  items: ParsedOrderItem[];
  modifications: ModificationInput[];
  specialInstructions: string[];
  ambiguousItems: AmbiguousItemResponse[];
  totalConfidence: number;
  suggestedTotal: number;
}

export interface ParsedOrderItem {
  menuItemId: string;
  menuItemName: string;
  quantity: number;
  modifications: ModificationInput[];
  confidence: number;
  price: number;
  originalText: string;
}

export interface AmbiguousItemResponse {
  originalText: string;
  possibleMatches: MenuItemMatch[];
  confidence: number;
  needsClarification: boolean;
  suggestions: string[];
}

export interface MenuItemMatch {
  menuItem: MenuItemWithModifiers;
  matchScore: number;
  matchReason: string;
}

// Session management types
export interface CreateSessionRequest {
  restaurantId: string;
  staffMemberId?: string;
}

export interface UpdateSessionRequest {
  status?: SessionStatus;
  audioStream?: string;
}

export interface SessionWithOrders extends OrderSession {
  orders: OrderWithItems[];
}

export interface OrderWithItems extends Order {
  items: OrderItemWithMenuItem[];
}

export interface OrderItemWithMenuItem extends OrderItem {
  menuItem: MenuItem;
}

// Real-time WebSocket types
export interface WebSocketMessage {
  type: 'transcription' | 'order_update' | 'session_update' | 'error';
  sessionId: string;
  data: any;
  timestamp: Date;
}

export interface TranscriptionMessage {
  type: 'transcription';
  sessionId: string;
  data: {
    transcript: string;
    isPartial: boolean;
    confidence: number;
  };
  timestamp: Date;
}

export interface OrderUpdateMessage {
  type: 'order_update';
  sessionId: string;
  data: {
    orderId: string;
    order: OrderWithItems;
    changes: OrderChange[];
  };
  timestamp: Date;
}

export interface OrderChange {
  type: 'item_added' | 'item_removed' | 'item_modified' | 'status_changed';
  itemId?: string;
  oldValue?: any;
  newValue?: any;
  description: string;
}

// Restaurant management types
export interface RestaurantWithMenus extends Restaurant {
  menus: MenuWithCategories[];
}

export interface CreateRestaurantRequest {
  name: string;
  settings?: Partial<ExtendedRestaurantSettings>;
}

export interface UpdateRestaurantRequest {
  name?: string;
  settings?: Partial<ExtendedRestaurantSettings>;
}

export interface ExtendedRestaurantSettings extends RestaurantSettings {
  maxOrderDuration?: number;
  supportedLanguages?: string[];
  customPrompts?: Record<string, string>;
}

// Menu management types
export interface CreateMenuRequest {
  restaurantId: string;
  name: string;
  active?: boolean;
}

export interface CreateCategoryRequest {
  menuId: string;
  name: string;
  displayOrder?: number;
}

export interface CreateMenuItemRequest {
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  aliases?: string[];
  inStock?: boolean;
}

export interface CreateModifierRequest {
  itemId: string;
  name: string;
  priceAdjustment?: number;
  type: ModifierType;
  required?: boolean;
}

// Analytics and reporting types
export interface OrderAnalytics {
  totalOrders: number;
  completedOrders: number;
  averageOrderValue: number;
  averageProcessingTime: number;
  accuracyRate: number;
  popularItems: PopularItem[];
  hourlyDistribution: HourlyStats[];
  confidenceDistribution: ConfidenceStats;
}

export interface PopularItem {
  menuItemId: string;
  menuItemName: string;
  orderCount: number;
  revenue: number;
  averageConfidence: number;
}

export interface HourlyStats {
  hour: number;
  orderCount: number;
  revenue: number;
  averageConfidence: number;
}

export interface ConfidenceStats {
  high: number; // >90%
  medium: number; // 70-90%
  low: number; // <70%
  averageScore: number;
}

// Error types
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: Date;
}

export interface ValidationError extends ApiError {
  code: 'VALIDATION_ERROR';
  fields: FieldError[];
}

export interface FieldError {
  field: string;
  message: string;
  value?: any;
}

// Audio processing types
export interface AudioProcessingConfig {
  sampleRate: number;
  channels: number;
  bitDepth: number;
  format: 'wav' | 'mp3' | 'webm';
  maxDuration: number;
  chunkSize: number;
}

export interface AudioLogWithOrder extends AudioLog {
  order: OrderWithItems;
}

// Search and filtering types
export interface MenuSearchRequest {
  query: string;
  restaurantId: string;
  categoryId?: string;
  includeAliases?: boolean;
  fuzzyMatch?: boolean;
}

export interface MenuSearchResponse {
  items: MenuItemWithModifiers[];
  totalResults: number;
  searchTime: number;
  suggestions: string[];
}

export interface OrderFilterRequest {
  restaurantId: string;
  status?: OrderStatus[];
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  sessionId?: string;
  page?: number;
  limit?: number;
}

// Export commonly used type unions
export type OrderData = OrderWithItems;
export type SessionData = SessionWithOrders;
export type RestaurantData = RestaurantWithMenus;