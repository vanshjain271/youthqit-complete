# YouthQit Mobile - Development Guide

Comprehensive development guide for contributors working on the YouthQit Android app.

## Development Environment

### Required Tools

- **VS Code** (Recommended) with extensions:
  - ESLint
  - Prettier
  - TypeScript and JavaScript Language Features
  - React Native Tools
  - GitLens

- **Android Studio** for:
  - AVD (Android Virtual Device) management
  - Native debugging
  - Layout inspection

### Code Quality Tools

- **ESLint**: Linting JavaScript/TypeScript
- **Prettier**: Code formatting
- **TypeScript**: Static type checking
- **Husky**: Pre-commit hooks (future)

## Architecture Overview

### Clean Architecture Layers

```
┌─────────────────────────────────────┐
│        Presentation Layer           │
│  (Screens, Components, Navigation)  │
├─────────────────────────────────────┤
│       State Management Layer        │
│      (Redux Store, Slices)          │
├─────────────────────────────────────┤
│        Business Logic Layer         │
│    (Services, Utilities, Types)     │
├─────────────────────────────────────┤
│          Data Layer                 │
│  (API Client, AsyncStorage, FCM)    │
└─────────────────────────────────────┘
```

### Design Patterns

1. **Singleton Pattern**: Services (API, FCM, Razorpay, WhatsApp)
2. **Redux Pattern**: Global state management
3. **Component Composition**: Reusable UI components
4. **Service Layer**: API abstraction
5. **Custom Hooks**: Typed Redux hooks

## Component Guidelines

### Component Structure

```typescript
/**
 * ComponentName
 * 
 * Brief description of what the component does
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/theme';

export interface ComponentNameProps {
  // Props interface
}

const ComponentName: React.FC<ComponentNameProps> = ({ ...props }) => {
  // Component logic
  
  return (
    // JSX
  );
};

const styles = StyleSheet.create({
  // Styles
});

export default ComponentName;
```

### Naming Conventions

- **Components**: PascalCase (e.g., `ProductCard`)
- **Files**: PascalCase for components (e.g., `ProductCard.tsx`)
- **Folders**: camelCase (e.g., `components/product/`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)
- **Functions**: camelCase (e.g., `fetchProducts`)
- **Types/Interfaces**: PascalCase (e.g., `Product`, `CartItem`)

### Component Best Practices

1. **Single Responsibility**: Each component should do one thing well
2. **Props Interface**: Always define TypeScript interfaces for props
3. **Default Props**: Use default parameters in function signature
4. **Memoization**: Use `React.memo()` for expensive components
5. **Accessibility**: Include `accessibilityLabel` and `accessibilityRole`
6. **Error Boundaries**: Wrap risky components in error boundaries (future)

## State Management

### Redux Slice Structure

```typescript
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Async thunks
export const fetchSomething = createAsyncThunk(
  'slice/fetchSomething',
  async (params, { rejectWithValue }) => {
    try {
      // API call
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Slice
const slice = createSlice({
  name: 'slice',
  initialState: {
    data: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    // Synchronous actions
  },
  extraReducers: (builder) => {
    // Handle async thunks
    builder
      .addCase(fetchSomething.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSomething.fulfilled, (state, action) => {
        state.isLoading = false;
        state.data = action.payload;
      })
      .addCase(fetchSomething.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});
```

### When to Use Redux vs Local State

**Use Redux for**:
- Authentication state
- Shopping cart
- Product catalog
- Order history
- Global UI state (theme, language)

**Use Local State for**:
- Form inputs
- Component-specific UI state
- Temporary data
- Animation state

## API Integration

### Service Layer Pattern

```typescript
class SomeService {
  private static instance: SomeService;

  private constructor() {
    // Private constructor for singleton
  }

  static getInstance(): SomeService {
    if (!SomeService.instance) {
      SomeService.instance = new SomeService();
    }
    return SomeService.instance;
  }

  async fetchData(params: Params): Promise<Response> {
    try {
      const response = await apiClient.get('/endpoint', { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): Error {
    // Centralized error handling
    return new Error(error.message);
  }
}

export default SomeService.getInstance();
```

### API Error Handling

1. **Network Errors**: Display user-friendly message
2. **401 Unauthorized**: Refresh token or redirect to login
3. **403 Forbidden**: Show access denied message
4. **404 Not Found**: Show "not found" message
5. **500 Server Error**: Show "server error" message
6. **Timeout**: Show "request timeout" message

## Styling Guidelines

### Theme Constants

Always use theme constants instead of hardcoded values:

```typescript
// ✅ Good
backgroundColor: COLORS.primary

// ❌ Bad
backgroundColor: '#007AFF'
```

### Responsive Design

Use relative units and dimensions:

```typescript
// ✅ Good
width: '90%',
padding: SPACING.md,
fontSize: TYPOGRAPHY.fontSize.md,

// ❌ Bad
width: 350,
padding: 16,
fontSize: 14,
```

### StyleSheet Best Practices

1. **Organized Styles**: Group related styles together
2. **No Inline Styles**: Use StyleSheet.create()
3. **Reusable Styles**: Extract common styles to theme
4. **Platform-Specific**: Use Platform.select() when needed
5. **Performance**: Avoid creating styles inside render

## Navigation

### Screen Props Pattern

```typescript
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MainTabParamList } from '../../types/navigation.types';

type ScreenNavigationProp = NativeStackNavigationProp<
  MainTabParamList,
  'ScreenName'
>;

type ScreenRouteProp = RouteProp<MainTabParamList, 'ScreenName'>;

interface ScreenProps {
  navigation: ScreenNavigationProp;
  route: ScreenRouteProp;
}
```

### Navigation Best Practices

1. **Type Safety**: Always define param lists
2. **Deep Linking**: Configure for push notifications
3. **Reset Navigation**: Use `navigation.reset()` carefully
4. **Go Back**: Check `navigation.canGoBack()` before going back
5. **Focus Effects**: Use `useFocusEffect` for screen-specific logic

## Testing Strategy

### Unit Tests (Future)

- Test utility functions
- Test Redux reducers
- Test API services
- Use Jest and React Native Testing Library

### Integration Tests (Future)

- Test navigation flows
- Test API integration
- Test state management

### Manual Testing Checklist

1. **Authentication**:
   - Login with valid/invalid OTP
   - Token refresh
   - Logout

2. **Products**:
   - Browse catalog
   - Search products
   - Filter products
   - View product details

3. **Cart**:
   - Add to cart
   - Update quantity
   - Remove items
   - Clear cart

4. **Orders**:
   - Create order
   - Payment flow
   - View order history
   - Cancel order

5. **Edge Cases**:
   - Network failure
   - API errors
   - Empty states
   - Loading states

## Performance Optimization

### React Native Performance

1. **FlatList Optimization**:
   ```typescript
   <FlatList
     data={data}
     keyExtractor={(item) => item.id}
     getItemLayout={getItemLayout} // For fixed height items
     maxToRenderPerBatch={10}
     windowSize={5}
     removeClippedSubviews={true}
   />
   ```

2. **Image Optimization**:
   ```typescript
   <FastImage
     source={{ uri, priority: FastImage.priority.normal }}
     resizeMode={FastImage.resizeMode.cover}
   />
   ```

3. **Redux Selectors**:
   ```typescript
   import { createSelector } from '@reduxjs/toolkit';

   const selectProducts = (state: RootState) => state.products.data;
   const selectFilters = (state: RootState) => state.products.filters;

   export const selectFilteredProducts = createSelector(
     [selectProducts, selectFilters],
     (products, filters) => {
       // Memoized filtering logic
     }
   );
   ```

### Bundle Size Optimization

1. **Code Splitting**: Use dynamic imports
2. **Tree Shaking**: Import only what you need
3. **Hermes Engine**: Enabled for Android
4. **ProGuard**: Enabled for release builds

## Security Best Practices

### Sensitive Data

1. **Never log**:
   - Passwords
   - OTP codes
   - API tokens
   - Payment details

2. **Storage**:
   - Use AsyncStorage for non-sensitive data
   - Consider react-native-keychain for sensitive data
   - Never store tokens in plain text

3. **Network**:
   - Always use HTTPS
   - Implement certificate pinning (future)
   - Validate SSL certificates

### Code Security

1. **Input Validation**: Validate all user inputs
2. **XSS Prevention**: Sanitize user-generated content
3. **Deep Link Validation**: Validate deep link parameters
4. **Dependency Audit**: Regular `npm audit`

## Git Workflow

### Branch Naming

- `feature/feature-name` - New features
- `bugfix/bug-name` - Bug fixes
- `hotfix/issue-name` - Critical fixes
- `refactor/refactor-name` - Code refactoring
- `docs/docs-name` - Documentation updates

### Commit Messages

Follow conventional commits:

```
type(scope): subject

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Test updates
- `chore`: Build/tooling changes

Example:
```
feat(cart): add quantity validation

- Validate quantity before adding to cart
- Show error message for invalid quantity
- Update cart item count in real-time

Closes #123
```

## Debugging

### React Native Debugger

1. Enable debug mode: Shake device → Debug
2. Chrome DevTools: `chrome://inspect`
3. React DevTools: Inspect component hierarchy
4. Redux DevTools: Monitor state changes

### Common Debug Commands

```cmd
# View device logs
adb logcat

# Clear app data
adb shell pm clear com.youthqit

# Reverse port for API
adb reverse tcp:3000 tcp:3000

# Start React Native Debugger
open "rndebugger://set-debugger-loc?host=localhost&port=8081"
```

### Performance Profiling

1. Enable Performance Monitor: Dev Menu → Show Perf Monitor
2. Use Flipper for advanced debugging
3. Profile with Chrome DevTools Performance tab

## Continuous Integration (Future)

### CI/CD Pipeline

1. **Lint and Type Check**:
   ```cmd
   npm run lint
   npm run type-check
   ```

2. **Tests**:
   ```cmd
   npm test
   ```

3. **Build**:
   ```cmd
   cd android && ./gradlew assembleRelease
   ```

4. **Deploy**:
   - Internal: Firebase App Distribution
   - Production: Google Play Store

## Common Pitfalls

### Android Specific

1. **Permissions**: Always request runtime permissions
2. **Back Button**: Handle hardware back button
3. **Keyboard**: Use KeyboardAvoidingView properly
4. **Status Bar**: Set translucent correctly
5. **Deep Links**: Configure intent filters

### React Native

1. **State Updates**: Never mutate state directly
2. **Async Operations**: Always handle promise rejections
3. **Memory Leaks**: Clean up subscriptions in useEffect
4. **Key Props**: Always provide unique keys in lists
5. **Dependencies**: Keep dependencies updated

## Resources

### Documentation

- React Native: https://reactnative.dev/
- React Navigation: https://reactnavigation.org/
- Redux Toolkit: https://redux-toolkit.js.org/
- TypeScript: https://www.typescriptlang.org/

### Community

- Stack Overflow: react-native tag
- GitHub Discussions: React Native repository
- Discord: Reactiflux

### Tools

- React Native CLI
- Android Studio
- VS Code
- Postman (API testing)
- Charles Proxy (Network inspection)

---

**Happy Coding! 🚀**
