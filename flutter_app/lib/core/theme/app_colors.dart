import 'package:flutter/material.dart';

/// Centralized color palette. Never hardcode colors in widgets —
/// reference AppColors.* so theming stays consistent and swappable.
class AppColors {
  AppColors._();

  // Brand
  static const Color primary = Color(0xFF2F6FED);
  static const Color primaryDark = Color(0xFF1A4FC4);
  static const Color secondary = Color(0xFF00C2A8);

  // Neutrals
  static const Color background = Color(0xFFF7F8FA);
  static const Color backgroundDark = Color(0xFF121212);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color surfaceDark = Color(0xFF1E1E1E);

  // Text
  static const Color textPrimary = Color(0xFF1A1C1E);
  static const Color textSecondary = Color(0xFF6B7280);
  static const Color textOnPrimary = Color(0xFFFFFFFF);

  // Status
  static const Color success = Color(0xFF22C55E);
  static const Color warning = Color(0xFFF59E0B);
  static const Color error = Color(0xFFEF4444);
  static const Color info = Color(0xFF3B82F6);

  // Borders / dividers
  static const Color border = Color(0xFFE5E7EB);
  static const Color divider = Color(0xFF2A2A2A);
}
