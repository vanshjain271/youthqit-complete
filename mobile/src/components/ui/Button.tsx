/**
 * Button Component
 * 
 * Reusable button with variants, sizes, and loading states
 * Production-ready with proper accessibility
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  style,
  onPress,
  ...props
}) => {
  const isDisabled = disabled || loading;

  const buttonStyle: ViewStyle[] = [
    styles.button,
    styles[`button_${variant}`],
    styles[`button_${size}`],
    fullWidth && styles.buttonFullWidth,
    isDisabled && styles.buttonDisabled,
    style,
  ];

  const textStyle: TextStyle[] = [
    styles.buttonText,
    styles[`buttonText_${variant}`],
    styles[`buttonText_${size}`],
    isDisabled && styles.buttonTextDisabled,
  ];

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' || variant === 'danger' ? COLORS.white : COLORS.primary}
        />
      ) : (
        <>
          {icon && iconPosition === 'left' && <>{icon}</>}
          <Text style={textStyle}>{title}</Text>
          {icon && iconPosition === 'right' && <>{icon}</>}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: SPACING.radius.md,
    paddingHorizontal: SPACING.lg,
    minHeight: 44, // iOS minimum touch target
  },
  buttonFullWidth: {
    width: '100%',
  },
  buttonDisabled: {
    opacity: 0.5,
  },

  // Variants
  button_primary: {
    backgroundColor: COLORS.primary,
  },
  button_secondary: {
    backgroundColor: COLORS.secondary,
  },
  button_outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  button_ghost: {
    backgroundColor: 'transparent',
  },
  button_danger: {
    backgroundColor: COLORS.error,
  },

  // Sizes
  button_small: {
    paddingVertical: SPACING.xs,
    minHeight: 36,
  },
  button_medium: {
    paddingVertical: SPACING.sm,
    minHeight: 44,
  },
  button_large: {
    paddingVertical: SPACING.md,
    minHeight: 52,
  },

  // Text styles
  buttonText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    textAlign: 'center',
  },
  buttonTextDisabled: {
    opacity: 0.7,
  },

  // Text variants
  buttonText_primary: {
    color: COLORS.white,
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  buttonText_secondary: {
    color: COLORS.white,
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  buttonText_outline: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  buttonText_ghost: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  buttonText_danger: {
    color: COLORS.white,
    fontSize: TYPOGRAPHY.fontSize.md,
  },

  // Text sizes
  buttonText_small: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  buttonText_medium: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  buttonText_large: {
    fontSize: TYPOGRAPHY.fontSize.lg,
  },
});

export default Button;
