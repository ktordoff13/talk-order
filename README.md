# Talk-Order

Voice-powered restaurant ordering system that uses AI to transform spoken orders into structured data in real-time.

## Features

- 🎤 Real-time voice recognition and transcription
- 🤖 AI-powered order parsing with natural language understanding
- 📱 Tablet-optimized interface for restaurant staff
- 🏪 Complete demo POS system with menu management
- ⚡ Sub-second latency for seamless ordering experience
- 📊 Order accuracy tracking and confidence scoring

## Architecture

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: NestJS + TypeScript + Prisma ORM
- **Database**: PostgreSQL with Redis for caching
- **AI Services**: Google Cloud Speech-to-Text + OpenAI GPT-4
- **Real-time**: WebSocket communication with Socket.io

## Quick Start

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- npm 9+

### Installation

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Start the development databases:
```bash
npm run docker:up
```

3. Set up environment variables:
```bash
# Backend
cp packages/backend/.env.example packages/backend/.env

# Frontend  
cp packages/frontend/.env.example packages/frontend/.env
```

4. Initialize the database:
```bash
npm run db:migrate
npm run db:seed
```

5. Start the development servers:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Database Admin (optional): http://localhost:8080

### Development Tools

- **Database GUI**: pgAdmin at http://localhost:8080 (admin@talkorder.com / admin)
- **Redis GUI**: Redis Commander at http://localhost:8081
- **API Health**: http://localhost:3000/health

## Project Structure

```
talk-order/
├── packages/
│   ├── backend/          # NestJS API server
│   │   ├── src/          # Source code
│   │   ├── prisma/       # Database schema and migrations
│   │   └── test/         # Backend tests
│   └── frontend/         # React application
│       ├── src/          # Source code
│       └── public/       # Static assets
├── docker-compose.yml    # Development services
└── package.json          # Monorepo configuration
```

## Available Scripts

### Root Level
- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build all packages for production
- `npm run test` - Run tests across all packages
- `npm run lint` - Lint all packages
- `npm run format` - Format code with Prettier
- `npm run docker:up` - Start development databases
- `npm run docker:down` - Stop development databases

### Backend
- `npm run dev:backend` - Start backend in development mode
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with sample data
- `npm run db:studio` - Open Prisma Studio

### Frontend
- `npm run dev:frontend` - Start frontend in development mode
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Configuration

### Database Setup

The application uses PostgreSQL as the primary database and Redis for caching and session management. Both are configured in `docker-compose.yml` for local development.

### Environment Variables

Key environment variables to configure:

**Backend (.env)**:
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string  
- `JWT_SECRET` - JWT signing secret
- `OPENAI_API_KEY` - OpenAI API key for order parsing
- `GOOGLE_CLOUD_*` - Google Cloud credentials for speech-to-text

**Frontend (.env)**:
- `VITE_API_URL` - Backend API URL
- `VITE_WS_URL` - WebSocket server URL

## Development Workflow

1. **Database Changes**: Update `packages/backend/prisma/schema.prisma` and run `npm run db:migrate`
2. **API Development**: Add controllers and services in `packages/backend/src/`
3. **Frontend Development**: Add components and pages in `packages/frontend/src/`
4. **Testing**: Run `npm run test` to execute the full test suite
5. **Code Quality**: Use `npm run lint` and `npm run format` before committing

## Next Steps

This is the foundational setup for the Talk-Order system. The next tasks involve:

1. Implementing core data models and database schema
2. Building the demo POS system foundation
3. Creating the voice capture and processing pipeline
4. Integrating AI services for speech recognition and order parsing

See the implementation plan in `.kiro/specs/talk-order/tasks.md` for detailed next steps.

## License

MIT License - see LICENSE file for details.