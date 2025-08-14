# Talk-Order System Design Document

## Overview

Talk-Order is a cloud-based SaaS application that transforms restaurant ordering through real-time voice recognition and AI-powered order processing. The system consists of a React TypeScript frontend optimized for tablets, a NestJS backend with real-time capabilities, and integrated AI services for speech-to-text and natural language processing.

The architecture prioritizes sub-second latency, high accuracy (>95%), and seamless staff workflow integration while providing a complete demo POS system for restaurant management.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        A[React Frontend<br/>TypeScript + Tailwind]
        B[Web Audio API]
        C[WebSocket Client]
    end
    
    subgraph "API Gateway"
        D[Load Balancer<br/>Cloudflare]
    end
    
    subgraph "Application Layer"
        E[NestJS Backend<br/>TypeScript]
        F[WebSocket Server<br/>Socket.io]
        G[Order Processing Service]
        H[Menu Management Service]
    end
    
    subgraph "AI Services"
        I[Google Cloud Speech-to-Text<br/>Streaming API]
        J[OpenAI GPT-4<br/>Order Parsing]
        K[AWS Transcribe<br/>Fallback]
    end
    
    subgraph "Data Layer"
        L[PostgreSQL<br/>Primary Database]
        M[Redis<br/>Session & Cache]
        N[Google Cloud Storage<br/>Audio Logs]
    end
    
    A --> D
    B --> A
    C --> F
    D --> E
    E --> G
    E --> H
    F --> E
    G --> I
    G --> J
    G --> K
    E --> L
    E --> M
    E --> N
```

### Technology Stack

**Frontend:**
- React 18+ with TypeScript for type safety and modern React features
- Tailwind CSS for responsive, tablet-optimized styling
- Web Audio API for microphone access and audio processing
- Socket.io client for real-time WebSocket communication
- React Query for efficient data fetching and caching

**Backend:**
- NestJS with TypeScript for scalable, modular architecture
- Socket.io for real-time bidirectional communication
- Prisma ORM for type-safe database operations
- Bull Queue for background job processing
- JWT authentication for secure API access

**AI/ML Services:**
- Primary: Google Cloud Speech-to-Text API (streaming recognition)
- NLP: OpenAI GPT-4 for intelligent order parsing
- Fallback: AWS Transcribe for redundancy
- Custom confidence scoring algorithm

**Infrastructure:**
- Deployment: Google Cloud Run for serverless scaling
- Database: Cloud SQL PostgreSQL for reliability
- Cache: Redis for session management and menu caching
- CDN: Cloudflare for global content delivery
- Storage: Google Cloud Storage for audio backup

## Components and Interfaces

### Frontend Components

#### Core Layout Components
```typescript
interface OrderingInterfaceProps {
  restaurantId: string;
  menuData: MenuData;
  onOrderComplete: (order: Order) => void;
}

interface SplitScreenLayoutProps {
  leftPanel: React.ReactNode; // Current order display
  rightPanel: React.ReactNode; // Menu reference
}
```

#### Voice Capture Components
```typescript
interface VoiceRecorderProps {
  onTranscriptionUpdate: (transcript: string) => void;
  onRecordingStateChange: (isRecording: boolean) => void;
  wakeWord?: string;
  autoStart?: boolean;
}

interface AudioVisualizerProps {
  audioStream: MediaStream;
  isRecording: boolean;
}
```

#### Order Display Components
```typescript
interface OrderItemProps {
  item: OrderItem;
  confidenceLevel: ConfidenceLevel;
  onEdit: (itemId: string) => void;
  onRemove: (itemId: string) => void;
}

interface OrderSummaryProps {
  order: Order;
  onConfirm: () => void;
  onEdit: () => void;
  readableFormat: boolean; // For staff to read aloud
}

type ConfidenceLevel = 'high' | 'medium' | 'low';
```

### Backend Services

#### Order Processing Service
```typescript
interface OrderProcessingService {
  processVoiceInput(audioStream: Buffer, menuContext: MenuData): Promise<ParsedOrder>;
  validateOrder(order: ParsedOrder): Promise<ValidationResult>;
  calculateConfidenceScores(items: OrderItem[]): Promise<ConfidenceScore[]>;
  handleOrderModifications(orderId: string, changes: OrderChange[]): Promise<Order>;
}

interface ParsedOrder {
  items: OrderItem[];
  modifications: Modification[];
  specialInstructions: string[];
  ambiguousItems: AmbiguousItem[];
  totalConfidence: number;
}
```

#### Menu Management Service
```typescript
interface MenuManagementService {
  getMenuByRestaurant(restaurantId: string): Promise<MenuData>;
  updateItemAvailability(itemId: string, available: boolean): Promise<void>;
  fuzzySearchItems(query: string, menuId: string): Promise<MenuItem[]>;
  getCategoryItems(categoryId: string): Promise<MenuItem[]>;
}
```

#### Real-time Communication Service
```typescript
interface WebSocketService {
  broadcastTranscription(sessionId: string, transcript: string): void;
  broadcastOrderUpdate(sessionId: string, order: Order): void;
  handleClientConnection(socket: Socket): void;
  handleClientDisconnection(socketId: string): void;
}
```

### AI Integration Interfaces

#### Speech-to-Text Service
```typescript
interface SpeechToTextService {
  startStreamingRecognition(config: RecognitionConfig): Promise<RecognitionStream>;
  processAudioChunk(chunk: Buffer): Promise<TranscriptionResult>;
  stopRecognition(): Promise<FinalTranscript>;
}

interface RecognitionConfig {
  languageCode: string;
  sampleRateHertz: number;
  enableAutomaticPunctuation: boolean;
  model: 'latest_long' | 'latest_short';
}
```

#### Order Intelligence Service
```typescript
interface OrderIntelligenceService {
  parseOrderFromTranscript(transcript: string, menuContext: MenuData): Promise<ParsedOrder>;
  resolveAmbiguity(ambiguousItem: AmbiguousItem, context: OrderContext): Promise<ResolvedItem>;
  extractModifications(itemText: string, availableModifiers: Modifier[]): Promise<Modification[]>;
  calculateItemConfidence(item: OrderItem, transcript: string): Promise<number>;
}
```

## Data Models

### Core Entities

```typescript
interface Restaurant {
  id: string;
  name: string;
  settings: RestaurantSettings;
  createdAt: Date;
  updatedAt: Date;
}

interface RestaurantSettings {
  wakeWord: string;
  confidenceThreshold: number;
  autoConfirmHighConfidence: boolean;
  enableAudioLogging: boolean;
}

interface Menu {
  id: string;
  restaurantId: string;
  name: string;
  active: boolean;
  categories: Category[];
  createdAt: Date;
  updatedAt: Date;
}

interface Category {
  id: string;
  menuId: string;
  name: string;
  displayOrder: number;
  items: MenuItem[];
}

interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  inStock: boolean;
  modifiers: Modifier[];
  aliases: string[]; // Alternative names for voice recognition
}

interface Modifier {
  id: string;
  itemId: string;
  name: string;
  priceAdjustment: number;
  type: 'addition' | 'substitution' | 'removal' | 'cooking_style';
  required: boolean;
}

interface Order {
  id: string;
  restaurantId: string;
  sessionId: string;
  status: OrderStatus;
  items: OrderItem[];
  totalAmount: number;
  specialInstructions: string[];
  audioLogUrl?: string;
  transcript: string;
  createdAt: Date;
  completedAt?: Date;
}

type OrderStatus = 'in_progress' | 'pending_review' | 'confirmed' | 'completed' | 'cancelled';

interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  modifications: Modification[];
  confidenceScore: number;
  originalTranscript: string;
  price: number;
}

interface Modification {
  modifierId: string;
  type: 'addition' | 'substitution' | 'removal' | 'cooking_style';
  value: string;
  priceAdjustment: number;
}
```

### Session Management

```typescript
interface OrderSession {
  id: string;
  restaurantId: string;
  staffMemberId?: string;
  status: 'active' | 'paused' | 'completed';
  currentOrder?: Order;
  audioStream?: string; // WebSocket connection ID
  startedAt: Date;
  lastActivity: Date;
}

interface AudioLog {
  id: string;
  orderId: string;
  audioUrl: string;
  transcript: string;
  duration: number;
  confidenceScores: Record<string, number>;
  createdAt: Date;
}
```

## Error Handling

### Error Categories and Responses

#### Voice Recognition Errors
```typescript
interface VoiceRecognitionError {
  type: 'microphone_access_denied' | 'audio_quality_poor' | 'transcription_failed';
  message: string;
  recoveryAction: string;
  retryable: boolean;
}

// Recovery strategies:
// - Microphone access: Show permission instructions
// - Audio quality: Display audio level indicator, suggest repositioning
// - Transcription failed: Switch to fallback service, manual entry option
```

#### AI Processing Errors
```typescript
interface AIProcessingError {
  type: 'api_rate_limit' | 'service_unavailable' | 'parsing_failed';
  message: string;
  fallbackStrategy: 'retry' | 'manual_entry' | 'simplified_parsing';
}

// Fallback strategies:
// - Rate limit: Queue request, show estimated wait time
// - Service unavailable: Switch to backup AI service
// - Parsing failed: Flag for manual review, suggest similar items
```

#### Network and Connectivity Errors
```typescript
interface ConnectivityError {
  type: 'websocket_disconnected' | 'api_timeout' | 'offline';
  message: string;
  offlineCapability: boolean;
}

// Offline handling:
// - Cache menu data locally
// - Store incomplete orders in localStorage
// - Sync when connection restored
```

### Error Boundaries and Recovery

```typescript
interface ErrorBoundaryState {
  hasError: boolean;
  errorType: string;
  errorMessage: string;
  canRecover: boolean;
}

// Recovery mechanisms:
// 1. Automatic retry with exponential backoff
// 2. Graceful degradation to manual entry
// 3. Persistent error logging for debugging
// 4. User-friendly error messages with clear next steps
```

## Testing Strategy

### Unit Testing
- **Voice Processing**: Mock Web Audio API, test audio chunk processing
- **Order Parsing**: Test AI response parsing with various transcript formats
- **Menu Matching**: Test fuzzy search algorithms with different input variations
- **Confidence Scoring**: Validate scoring algorithms with known good/bad matches
- **Data Models**: Test Prisma model validations and relationships

### Integration Testing
- **Voice-to-Order Pipeline**: End-to-end testing from audio input to parsed order
- **WebSocket Communication**: Test real-time updates and connection handling
- **AI Service Integration**: Test with actual API responses and error conditions
- **Database Operations**: Test complex queries and transaction handling

### Performance Testing
- **Latency Testing**: Measure voice-to-display latency under various loads
- **Concurrent Users**: Test multiple simultaneous ordering sessions
- **Memory Usage**: Monitor memory consumption during long ordering sessions
- **Network Resilience**: Test behavior under poor network conditions

### Accuracy Testing
- **Menu Item Recognition**: Test with real restaurant menus (McDonald's, Starbucks)
- **Accent Variations**: Test with different English accents and speech patterns
- **Background Noise**: Test performance in typical restaurant environments
- **Complex Orders**: Test multi-item orders with extensive modifications

### User Experience Testing
- **Tablet Usability**: Test touch interactions and screen responsiveness
- **Staff Workflow**: Time staff training and order processing efficiency
- **Error Recovery**: Test user experience when errors occur
- **Accessibility**: Ensure compliance with WCAG guidelines

## Performance Considerations

### Latency Optimization
- **Streaming Processing**: Process audio chunks as they arrive, not after completion
- **Predictive Caching**: Pre-load likely menu items based on order patterns
- **Connection Pooling**: Maintain persistent connections to AI services
- **Edge Computing**: Deploy processing closer to restaurant locations

### Scalability Design
- **Horizontal Scaling**: Stateless services that can scale independently
- **Database Optimization**: Proper indexing for menu searches and order queries
- **Caching Strategy**: Multi-level caching (Redis, CDN, browser)
- **Queue Management**: Background processing for non-critical operations

### Resource Management
- **Memory Efficiency**: Proper cleanup of audio streams and WebSocket connections
- **CPU Optimization**: Efficient audio processing algorithms
- **Bandwidth Management**: Compress audio streams, optimize WebSocket messages
- **Storage Optimization**: Intelligent audio log retention policies

This design provides a robust foundation for building the Talk-Order system with the required performance, accuracy, and user experience characteristics while maintaining scalability and reliability.