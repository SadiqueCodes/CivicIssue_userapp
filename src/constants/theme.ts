export const colors = {
  primary: '#1a1a1a',
  primaryDark: '#424242',
  secondary: '#757575',
  background: '#fafafa',
  surface: '#ffffff',
  text: {
    primary: '#1a1a1a',
    secondary: '#757575',
    light: '#9e9e9e',
  },
  border: '#e0e0e0',
  success: '#424242',
  warning: '#757575',
  error: '#616161',
  
  // Category colors - all neutral
  categories: {
    road: '#424242',
    lighting: '#616161',
    sanitation: '#757575',
    parks: '#9e9e9e',
    water: '#bdbdbd',
    other: '#757575',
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