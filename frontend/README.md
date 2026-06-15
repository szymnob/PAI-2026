# Frontend - FinFlow Personal Budget Assistant

React + TypeScript + Vite frontend dla aplikacji zarządzania budżetem.

## 📋 Struktura

```
frontend/
├── src/
│   ├── components/      # Reusable React components
│   ├── pages/           # Page-level components
│   ├── services/        # API service layer
│   ├── App.tsx          # Root component
│   ├── main.tsx         # Entry point
│   ├── App.css
│   └── index.css
├── public/              # Static assets
├── index.html           # HTML template
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript config
├── package.json         # Dependencies
├── Dockerfile
└── .dockerignore
```

## 🛠️ Setup

### Requirements
- Node.js 18+
- npm/yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server (port 5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

Development server: `http://localhost:5173`
API endpoint: `http://localhost:8000` (default)

## 📦 Dependencies

- **react** - UI library
- **react-dom** - React DOM rendering
- **axios** - HTTP client
- **recharts** - Charts & visualizations
- **typescript** - Type safety
- **vite** - Build tool

## 🎨 Features

- **Authentication**
  - Registration form
  - Login with JWT storage
  - Persistent session

- **Dashboard**
  - Account summary
  - Monthly budget status
  - Transaction history

- **Visualizations**
  - Pie chart of expenses by category
  - Progress bars for budget utilization
  - Real-time balance updates

- **Transactions**
  - Add new transaction
  - View transaction history
  - Edit/delete operations
  - Filter by category/date

- **Categories**
  - Create custom budget categories
  - Set monthly limits
  - Track spending per category

## 🌐 Environment Variables

```env
REACT_APP_API_URL=http://localhost:8000
```

## 🚀 Deployment

### Docker

```bash
docker build -t finflow-frontend .
docker run -p 3000:3000 finflow-frontend
```

### Docker Compose

```bash
docker-compose up frontend
```

## 📝 TypeScript Configuration

- Strict mode enabled
- Target: ES2020
- Module: ESNext
- JSX: react-jsx
