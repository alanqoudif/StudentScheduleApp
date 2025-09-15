import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { Dimensions, Platform } from 'react-native';

// Light theme colors - Updated to match design
const lightColors = {
  primary: '#5B9BD5',
  onPrimary: '#FFFFFF',
  primaryContainer: '#E8F4FD',
  onPrimaryContainer: '#1A365D',
  secondary: '#FF8C42',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#FFF4E6',
  onSecondaryContainer: '#8B4513',
  tertiary: '#5B9BD5',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#E8F4FD',
  onTertiaryContainer: '#1A365D',
  error: '#E53E3E',
  onError: '#FFFFFF',
  errorContainer: '#FED7D7',
  onErrorContainer: '#742A2A',
  background: '#F7FAFC',
  onBackground: '#1A202C',
  surface: '#FFFFFF',
  onSurface: '#1A202C',
  surfaceVariant: '#E2E8F0',
  onSurfaceVariant: '#4A5568',
  outline: '#CBD5E0',
  outlineVariant: '#E2E8F0',
  shadow: '#000000',
  scrim: '#000000',
  inverseSurface: '#2D3748',
  inverseOnSurface: '#FFFFFF',
  inversePrimary: '#90CDF4',
  elevation: {
    level0: 'transparent',
    level1: '#FFFFFF',
    level2: '#FAFAFA',
    level3: '#F5F5F5',
    level4: '#F0F0F0',
    level5: '#EEEEEE',
  },
  surfaceDisabled: 'rgba(203, 213, 224, 0.12)',
  onSurfaceDisabled: 'rgba(26, 32, 44, 0.38)',
  backdrop: 'rgba(0, 0, 0, 0.4)',
};

// Dark theme colors - Updated to match design
const darkColors = {
  primary: '#90CDF4',
  onPrimary: '#1A365D',
  primaryContainer: '#2C5282',
  onPrimaryContainer: '#E8F4FD',
  secondary: '#FBB040',
  onSecondary: '#8B4513',
  secondaryContainer: '#C05621',
  onSecondaryContainer: '#FFF4E6',
  tertiary: '#90CDF4',
  onTertiary: '#1A365D',
  tertiaryContainer: '#2C5282',
  onTertiaryContainer: '#E8F4FD',
  error: '#FC8181',
  onError: '#742A2A',
  errorContainer: '#C53030',
  onErrorContainer: '#FED7D7',
  background: '#1A202C',
  onBackground: '#F7FAFC',
  surface: '#2D3748',
  onSurface: '#F7FAFC',
  surfaceVariant: '#4A5568',
  onSurfaceVariant: '#E2E8F0',
  outline: '#718096',
  outlineVariant: '#4A5568',
  shadow: '#000000',
  scrim: '#000000',
  inverseSurface: '#F7FAFC',
  inverseOnSurface: '#1A202C',
  inversePrimary: '#5B9BD5',
  elevation: {
    level0: 'transparent',
    level1: '#2D3748',
    level2: '#4A5568',
    level3: '#718096',
    level4: '#A0AEC0',
    level5: '#CBD5E0',
  },
  surfaceDisabled: 'rgba(113, 128, 150, 0.12)',
  onSurfaceDisabled: 'rgba(247, 250, 252, 0.38)',
  backdrop: 'rgba(0, 0, 0, 0.4)',
};

export const customLightTheme = {
  ...MD3LightTheme,
  colors: lightColors,
};

export const customDarkTheme = {
  ...MD3DarkTheme,
  colors: darkColors,
};

// Additional custom colors for specific use cases
export const customColors = {
  light: {
    cardBackground: '#FFFFFF',
    cardBorder: '#E2E8F0',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    accent: '#5B9BD5',
    accentLight: '#E3F2FD',
    success: '#10B981',
    successLight: '#D1FAE5',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    info: '#3B82F6',
    infoLight: '#DBEAFE',
    purple: '#8B5CF6',
    purpleLight: '#EDE9FE',
    pink: '#EC4899',
    pinkLight: '#FCE7F3',
    gradient: {
      primary: ['#5B9BD5', '#90CDF4'],
      secondary: ['#F59E0B', '#FBB040'],
      success: ['#10B981', '#34D399'],
      purple: ['#8B5CF6', '#A78BFA'],
      background: ['#F7FAFC', '#E8F4FD'],
    },
  },
  dark: {
    cardBackground: '#2D3748',
    cardBorder: '#4A5568',
    textSecondary: '#D1D5DB',
    textTertiary: '#9CA3AF',
    accent: '#90CDF4',
    accentLight: 'rgba(144, 205, 244, 0.15)',
    success: '#34D399',
    successLight: 'rgba(52, 211, 153, 0.15)',
    warning: '#FBBF24',
    warningLight: 'rgba(251, 191, 36, 0.15)',
    info: '#60A5FA',
    infoLight: 'rgba(96, 165, 250, 0.15)',
    purple: '#A78BFA',
    purpleLight: 'rgba(167, 139, 250, 0.15)',
    pink: '#F472B6',
    pinkLight: 'rgba(244, 114, 182, 0.15)',
    gradient: {
      primary: ['#2C5282', '#90CDF4'],
      secondary: ['#D97706', '#FBBF24'],
      success: ['#047857', '#34D399'],
      purple: ['#6D28D9', '#A78BFA'],
      background: ['#1A202C', '#2D3748'],
    },
  },
};

// Responsive design utilities
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const breakpoints = {
  xs: 0,
  sm: 375,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export const getScreenSize = () => {
  if (screenWidth >= breakpoints.xl) return 'xl';
  if (screenWidth >= breakpoints.lg) return 'lg';
  if (screenWidth >= breakpoints.md) return 'md';
  if (screenWidth >= breakpoints.sm) return 'sm';
  return 'xs';
};

export const isSmallScreen = screenWidth < breakpoints.sm;
export const isMediumScreen = screenWidth >= breakpoints.sm && screenWidth < breakpoints.md;
export const isLargeScreen = screenWidth >= breakpoints.md;

// Responsive spacing system
export const spacing = {
  xs: isSmallScreen ? 4 : 6,
  sm: isSmallScreen ? 6 : 8,
  md: isSmallScreen ? 8 : 12,
  lg: isSmallScreen ? 12 : 16,
  xl: isSmallScreen ? 16 : 20,
  xxl: isSmallScreen ? 20 : 24,
  xxxl: isSmallScreen ? 24 : 32,
};

// Responsive typography
export const typography = {
  h1: {
    fontSize: isSmallScreen ? 24 : 28,
    fontWeight: '700' as const,
    lineHeight: isSmallScreen ? 32 : 36,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: isSmallScreen ? 20 : 24,
    fontWeight: '600' as const,
    lineHeight: isSmallScreen ? 28 : 32,
    letterSpacing: -0.25,
  },
  h3: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: '600' as const,
    lineHeight: isSmallScreen ? 24 : 28,
    letterSpacing: 0,
  },
  h4: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '600' as const,
    lineHeight: isSmallScreen ? 22 : 24,
    letterSpacing: 0,
  },
  body1: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '400' as const,
    lineHeight: isSmallScreen ? 20 : 24,
    letterSpacing: 0.15,
  },
  body2: {
    fontSize: isSmallScreen ? 12 : 14,
    fontWeight: '400' as const,
    lineHeight: isSmallScreen ? 18 : 20,
    letterSpacing: 0.25,
  },
  caption: {
    fontSize: isSmallScreen ? 10 : 12,
    fontWeight: '400' as const,
    lineHeight: isSmallScreen ? 14 : 16,
    letterSpacing: 0.4,
  },
  button: {
    fontSize: isSmallScreen ? 12 : 14,
    fontWeight: '600' as const,
    lineHeight: isSmallScreen ? 16 : 20,
    letterSpacing: 0.75,
    textTransform: 'uppercase' as const,
  },
};

// Responsive component sizes
export const componentSizes = {
  button: {
    height: isSmallScreen ? 40 : 48,
    minWidth: isSmallScreen ? 80 : 100,
    paddingHorizontal: isSmallScreen ? 12 : 16,
    borderRadius: isSmallScreen ? 8 : 12,
  },
  card: {
    borderRadius: isSmallScreen ? 12 : 16,
    padding: isSmallScreen ? 12 : 16,
    margin: isSmallScreen ? 8 : 12,
  },
  input: {
    height: isSmallScreen ? 44 : 52,
    borderRadius: isSmallScreen ? 8 : 12,
    paddingHorizontal: isSmallScreen ? 12 : 16,
  },
  icon: {
    small: isSmallScreen ? 16 : 20,
    medium: isSmallScreen ? 20 : 24,
    large: isSmallScreen ? 24 : 28,
    xlarge: isSmallScreen ? 32 : 40,
  },
  avatar: {
    small: isSmallScreen ? 32 : 40,
    medium: isSmallScreen ? 48 : 56,
    large: isSmallScreen ? 64 : 72,
  },
};

// Animation configurations
export const animations = {
  fast: 150,
  normal: 250,
  slow: 350,
  spring: {
    damping: 20,
    stiffness: 200,
    mass: 0.8,
  },
  timing: {
    duration: 250,
    useNativeDriver: true,
  },
};

// Shadow configurations
export const shadows = {
  small: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    android: {
      elevation: 2,
    },
  }),
  medium: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
    },
    android: {
      elevation: 4,
    },
  }),
  large: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
    },
    android: {
      elevation: 8,
    },
  }),
};

// Accessibility helpers
export const accessibility = {
  minTouchTarget: 44,
  focusRingWidth: 2,
  animationDuration: 200,
};

// Export everything as a unified theme object
export const theme = {
  light: customLightTheme,
  dark: customDarkTheme,
  colors: customColors,
  spacing,
  typography,
  componentSizes,
  animations,
  shadows,
  accessibility,
  breakpoints,
  screenSize: getScreenSize(),
  isSmallScreen,
  isMediumScreen,
  isLargeScreen,
};