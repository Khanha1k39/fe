# Modern React Application

A modern React application built with TypeScript, Vite, React Router, Redux Toolkit, TanStack Query, and Axios.

## 🚀 Features

- **React 19** - Latest version with concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool
- **React Router** - Client-side routing
- **Redux Toolkit** - Modern state management
- **TanStack Query** - Server state management
- **Axios** - HTTP client with interceptors
- **Tailwind CSS** - Utility-first CSS framework
- **Path Aliases** - Clean imports with `@` prefixes
- **Modern Folder Structure** - Organized and scalable

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Basic UI components (Button, ThemeToggle, etc.)
│   └── layout/         # Layout components (Header, Footer, etc.)
├── pages/              # Page components
│   ├── home/           # Home page
│   ├── about/          # About page
│   └── users/          # Users page
├── hooks/              # Custom React hooks
│   └── api/            # TanStack Query hooks
├── services/           # API and external services
│   └── api/            # Axios service layer
├── store/              # Redux store
│   └── slices/         # Redux slices
├── providers/          # React providers
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
├── constants/          # Application constants
├── contexts/           # React contexts
└── router/             # Routing configuration
```

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🎯 Path Aliases

The project uses path aliases for cleaner imports:

- `@/` - Points to `src/`
- `@components/` - Points to `src/components/`
- `@pages/` - Points to `src/pages/`
- `@hooks/` - Points to `src/hooks/`
- `@utils/` - Points to `src/utils/`
- `@services/` - Points to `src/services/`
- `@types/` - Points to `src/types/`
- `@constants/` - Points to `src/constants/`
- `@contexts/` - Points to `src/contexts/`
- `@router/` - Points to `src/router/`
- `@store/` - Points to `src/store/`

## 🚀 Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:5173](http://localhost:5173) in your browser

## 🔧 Tech Stack Details

### Redux Toolkit
- **Store**: Centralized state management
- **Slices**: Feature-based state organization
- **Typed Hooks**: `useAppSelector` and `useAppDispatch`

### TanStack Query
- **Server State**: Automatic caching and synchronization
- **Mutations**: Optimistic updates and error handling
- **Query Keys**: Organized cache invalidation

### Axios
- **Interceptors**: Automatic token handling
- **Error Handling**: Global error management
- **Type Safety**: Full TypeScript support

## 📝 Adding New Features

1. **Components**: Add reusable components in `src/components/`
2. **Pages**: Add new pages in `src/pages/`
3. **Hooks**: Add custom hooks in `src/hooks/`
4. **Services**: Add API services in `src/services/`
5. **Store**: Add Redux slices in `src/store/slices/`
6. **Types**: Add TypeScript types in `src/types/`
7. **Utils**: Add utility functions in `src/utils/`

## 🎨 Styling

This project uses Tailwind CSS for styling. You can customize the design system by modifying `tailwind.config.js`.

## 🔐 Authentication

The app includes authentication state management with Redux and automatic token handling with Axios interceptors.

## 📊 State Management

- **Client State**: Redux Toolkit for UI state, user preferences, etc.
- **Server State**: TanStack Query for API data, caching, and synchronization
- **Form State**: Consider using React Hook Form for complex forms

## 🌐 API Integration

The Axios service layer provides:
- Automatic token injection
- Request/response interceptors
- Error handling
- Type-safe API calls