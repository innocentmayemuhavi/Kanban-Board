# Kanban Board

A modern, feature-rich Kanban board application built with React, TypeScript, and Vite. Drag and drop tasks between columns, manage your workflow efficiently, and persist your data locally.

## Features

- 🎯 **Drag & Drop**: Intuitive drag-and-drop interface for moving tasks between columns
- 📝 **Task Management**: Create, view, edit, and delete tasks with detailed information
- 🎨 **Modern UI**: Clean, responsive design with styled-components
- 💾 **Local Persistence**: Automatic saving to localStorage
- 🐳 **Docker Support**: Production-ready containerization
- ⚡ **Fast Performance**: Built with Vite and React 19

## How to Run

### Development Mode

1. **Install Dependencies**

   ```bash
   npm install
   # or
   yarn install
   ```

2. **Start Development Server**

   ```bash
   npm run dev
   # or
   yarn dev
   ```

3. **Open in Browser**

   Navigate to `http://localhost:5173`

### Production Build

1. **Build the Application**

   ```bash
   npm run build
   # or
   yarn build
   ```

2. **Preview Production Build**
   ```bash
   npm run preview
   # or
   yarn preview
   ```

### Docker Deployment

For containerized deployment, see [DOCKER.md](./DOCKER.md) for detailed instructions.

**Quick Start with Docker:**

```bash
docker-compose up -d
```

Access the application at `http://localhost:3000`

## Architecture

### Tech Stack

- **Frontend Framework**: React 19.1.1
- **Language**: TypeScript 5.9.3
- **Build Tool**: Vite (rolldown-vite 7.1.14) with SWC
- **Styling**: styled-components 6.1.19
- **Routing**: react-router-dom 7.9.5
- **State Management**: React Context API
- **Storage**: Browser localStorage
- **Containerization**: Docker with Nginx

### Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── kanban-board/    # Main board container
│   ├── kanban-column/   # Column component with drag-drop
│   ├── kanban-card/     # Individual task card
│   ├── draggable-list/  # Drag-and-drop list wrapper
│   ├── add-card-modal/  # Modal for creating tasks
│   ├── edit-card-modal/ # Modal for editing tasks
│   ├── card-detail-modal/ # Modal for viewing task details
│   └── layout/          # App layout components
├── context/             # Global state management (React Context)
├── types/               # TypeScript type definitions
├── utils/               # Utility functions (board logic, storage)
├── pages/               # Route pages (dashboard, not-found)
└── shared/              # Shared constants and configurations
```

### Key Components

#### KanbanBoard

Main container component that manages the overall board state and renders columns.

#### KanbanColumn

Individual column component that:

- Renders tasks within a column
- Handles drag-and-drop events
- Provides add/edit/delete functionality for the column
- Supports dropping into empty columns

#### KanbanCard

Task card component that:

- Displays task information (title, assignee, priority)
- Is draggable between columns
- Opens detail modal on click
- Supports edit and delete operations

#### Modals

- **AddCardModal**: Form-based task creation with validation
- **EditCardModal**: Form-based task editing
- **CardDetailModal**: View full task details with action buttons

#### Context Provider

Global state management using React Context API:

- Manages board data (columns and cards)
- Provides CRUD operations (create, read, update, delete)
- Handles localStorage persistence
- Exposes state and methods via `useKanban` hook

### Data Flow

1. **State Management**: Global state is managed by the Context API in `src/context/index.tsx`
2. **Persistence**: Changes are automatically saved to localStorage via useEffect
3. **Updates**: Components use the `useKanban` hook to access state and dispatch actions
4. **Drag & Drop**: Custom drag-and-drop implementation using HTML5 Drag and Drop API

### Drag & Drop System

The drag-and-drop functionality is implemented using:

- **HTML5 Drag and Drop API**: Native browser drag-and-drop events
- **DraggableList Component**: Reusable list wrapper with drag handlers
- **Data Transfer**: Card ID and source column information passed during drag
- **Drop Zones**: Both cards and empty column areas accept drops

## Available Scripts

- `npm run dev` - Start development server with HMR
- `npm run build` - Build for production (TypeScript compilation + Vite build)
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint for code quality checks

## Development Notes

### ESLint Configuration

For enhanced type-aware linting in production applications, you can expand the ESLint configuration:

```js
export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```
