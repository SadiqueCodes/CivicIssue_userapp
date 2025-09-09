export const colors = {
  primary: '#4e9c88', // Teal primary
  primaryDark: '#3d7b6a',
  secondary: '#ffcf3d', // Yellow accent
  background: '#f5f5f5', // Light gray background
  surface: '#ffffff', // Pure white surfaces
  text: {
    primary: '#212121', // Dark text
    secondary: '#8a8a8a', // Medium gray
    light: '#8a8a8a',
  },
  border: '#f5f5f5',
  success: '#4e9c88',
  warning: '#ffcf3d',
  error: '#f68078', // Coral error color
  accent: '#f68078', // Coral accent
  
  // Category colors - vibrant and modern
  categories: {
    road: '#ffcf3d', // Yellow
    lighting: '#f68078', // Coral
    sanitation: '#4e9c88', // Teal
    parks: '#8a8a8a', // Gray
    water: '#4e9c88', // Teal
    other: '#8a8a8a', // Gray
  }
};

export const typography = {
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  fontWeights: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 999,
};

export const shadows = {
  sm: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
};