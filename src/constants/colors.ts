/**
 * Color Palette for E-Campus-Marketplace App
 * Centralized color definitions used across all screens
 */

export const colors = {
  // Primary Colors
  primary: '#A73D3D',      // Red/Maroon - Main brand color for buttons, links, accents
  primaryDark: '#8B2E2E',  // Darker shade for hover/pressed states
  
  // Neutral Colors
  white: '#FFFFFF',        // White background
  background: '#F9F9F9',   // Light gray background for cards and inputs
  surface: '#F0F0F0',      // Slightly darker gray for subtle surfaces
  
  // Text Colors
  textPrimary: '#000000',  // Black - Main text
  textSecondary: '#666666', // Gray - Subtitle and secondary text
  textTertiary: '#999999',  // Light gray - Disabled or tertiary text
  
  // Border Colors
  border: '#E0E0E0',        // Light gray - Borders and dividers
  borderLight: '#F0F0F0',   // Very light - Subtle borders
  
  // Status Colors
  success: '#4CAF50',       // Green - Success, add to cart
  error: '#FF3B30',         // Red - Errors, delete actions
  warning: '#FFC107',       // Yellow - Warnings
  info: '#2196F3',          // Blue - Information
  
  // Semantic Colors
  overlay: 'rgba(0, 0, 0, 0.5)', // Semi-transparent black for overlays
  
  // Feature-Specific Colors
  accent: '#A73D3D',        // Red accent (same as primary)
  disabled: '#CCCCCC',      // Gray for disabled states
};

// Color groups by usage
export const colorPalette = {
  buttons: {
    primary: colors.primary,
    primaryPressed: colors.primaryDark,
    secondary: colors.white,
    secondaryBorder: colors.border,
    disabled: colors.disabled,
    text: colors.white,
    textSecondary: colors.primary,
  },
  inputs: {
    background: colors.background,
    border: colors.border,
    text: colors.textPrimary,
    placeholder: colors.textTertiary,
    focusedBorder: colors.primary,
  },
  cards: {
    background: colors.background,
    border: colors.border,
    text: colors.textPrimary,
    subtitle: colors.textSecondary,
  },
  navigation: {
    active: colors.primary,
    inactive: colors.textTertiary,
    background: colors.white,
    border: colors.border,
  },
  status: {
    success: colors.success,
    error: colors.error,
    warning: colors.warning,
    info: colors.info,
  },
  text: {
    primary: colors.textPrimary,
    secondary: colors.textSecondary,
    tertiary: colors.textTertiary,
    inverted: colors.white,
  },
  backgrounds: {
    primary: colors.white,
    secondary: colors.background,
    tertiary: colors.surface,
  },
};
