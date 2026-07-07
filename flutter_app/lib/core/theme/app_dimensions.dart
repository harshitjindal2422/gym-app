import 'package:flutter_screenutil/flutter_screenutil.dart';

/// Spacing, radius, and sizing tokens. Use these instead of
/// magic numbers so spacing stays consistent and responsive.
class AppDimensions {
  AppDimensions._();

  // Spacing
  static double get xs => 4.w;
  static double get sm => 8.w;
  static double get md => 16.w;
  static double get lg => 24.w;
  static double get xl => 32.w;
  static double get xxl => 48.w;

  // Radius
  static double get radiusSm => 6.r;
  static double get radiusMd => 12.r;
  static double get radiusLg => 20.r;
  static double get radiusFull => 999.r;

  // Component sizing
  static double get buttonHeight => 52.h;
  static double get inputHeight => 52.h;
  static double get iconSm => 16.w;
  static double get iconMd => 24.w;
  static double get iconLg => 32.w;
}
