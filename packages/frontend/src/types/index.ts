/**
 * Shared types for the Talk-Order frontend
 * These types mirror the backend types for consistency
 */

// Core entity types
export interface Restaurant {
  id: string;
  name: string;
  settings: RestaurantSettings;
  createdAt: Date;
  updatedAt: Date;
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
  categories?: Category[];
}

export interface Category {
  id: string;
  menuId: string;
  name: string;
  displayOrder: number;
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
  modifiers?: Modifier[];
}

export interface Modifier {
  id: string;
  itemId: string;
  name: string;
  priceAdjustment: number;
  type: ModifierType;
  required: boolean;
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
  items?: OrderItem[];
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
  orders?: Order[];
}

// Enums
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

// Composite types for UI consumption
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

export interface OrderWithItems extends Order {
  items: OrderItemWithMenuItem[];
}

export interface OrderItemWithMenuItem extends OrderItem {
  menuItem: MenuItem;
}

// Voice processing types
export interface VoiceProcessingResponse {
  transcript: string;
  parsedOrder: ParsedOrderResponse;
  confidence: number;
  processingTime: number;
}

export interface ParsedOrderResponse {
  items: ParsedOrderItem[];
  modifications: Modification[];
  specialInstructions: string[];
  ambiguousItems: AmbiguousItemResponse[];
  totalConfidence: number;
  suggestedTotal: number;
}

export interface ParsedOrderItem {
  menuItemId: string;
  menuItemName: string;
  quantity: number;
  modifications: Modification[];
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

// UI-specific types
export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface ConfidenceIndicator {
  level: ConfidenceLevel;
  score: number;
  color: 'green' | 'yellow' | 'red';
  message: string;
}

// WebSocket message types
export interface WebSocketMessage {
  type: 'transcription' | 'order_update' | 'session_update' | 'error';
  sessionId: string;
  data: any;
  timestamp: Date;
}

export interface TranscriptionMessage extends WebSocketMessage {
  type: 'transcription';
  data: {
    transcript: string;
    isPartial: boolean;
    confidence: number;
  };
}

export interface OrderUpdateMessage extends WebSocketMessage {
  type: 'order_update';
  data: {
    orderId: string;
    order: OrderWithItems;
    changes: OrderChange[];
  };
}

export interface OrderChange {
  type: 'item_added' | 'item_removed' | 'item_modified' | 'status_changed';
  itemId?: string;
  oldValue?: any;
  newValue?: any;
  description: string;
}

// API response types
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

// Menu management types
export interface MenuWithCategories extends Menu {
  categories: CategoryWithItems[];
}

export interface CreateRestaurantRequest {
  name: string;
  settings?: Partial<RestaurantSettings>;
}

export interface UpdateRestaurantRequest {
  name?: string;
  settings?: Partial<RestaurantSettings>;
}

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

// Order management types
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

// Component prop types
export interface OrderingInterfaceProps {
  restaurantId: string;
  menuData: MenuData;
  onOrderComplete: (order: OrderWithItems) => void;
}

export interface SplitScreenLayoutProps {
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
}

export interface VoiceRecorderProps {
  onTranscriptionUpdate: (transcript: string) => void;
  onRecordingStateChange: (isRecording: boolean) => void;
  wakeWord?: string;
  autoStart?: boolean;
}

export interface OrderItemProps {
  item: OrderItemWithMenuItem;
  confidenceLevel: ConfidenceLevel;
  onEdit: (itemId: string) => void;
  onRemove: (itemId: string) => void;
}

export interface OrderSummaryProps {
  order: OrderWithItems;
  onConfirm: () => void;
  onEdit: () => void;
  readableFormat: boolean;
}

// Utility functions for confidence levels
export const getConfidenceLevel = (score: number): ConfidenceLevel => {
  if (score >= 0.9) return 'high';
  if (score >= 0.7) return 'medium';
  return 'low';
};

export const getConfidenceIndicator = (score: number): ConfidenceIndicator => {
  const level = getConfidenceLevel(score);
  
  switch (level) {
    case 'high':
      return {
        level,
        score,
        color: 'green',
        message: 'High confidence - ready to proceed'
      };
    case 'medium':
      return {
        level,
        score,
        color: 'yellow',
        message: 'Medium confidence - please review'
      };
    case 'low':
      return {
        level,
        score,
        color: 'red',
        message: 'Low confidence - needs clarification'
      };
  }
};