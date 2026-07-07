import 'package:flutter/material.dart';

import '../../../../core/theme/app_dimensions.dart';
import '../../../../core/theme/app_text_styles.dart';
import '../../../../core/utils/responsive.dart';

/// Shared shell for Login/Register/ForgotPassword/Otp screens:
/// centers content, caps width on tablet/desktop, scrolls on
/// overflow (keyboard-safe), and renders a consistent title/subtitle.
class AuthScaffold extends StatelessWidget {
  const AuthScaffold({
    super.key,
    required this.title,
    this.subtitle,
    required this.children,
    this.leading,
  });

  final String title;
  final String? subtitle;
  final List<Widget> children;
  final Widget? leading;

  @override
  Widget build(BuildContext context) {
    final maxWidth = Responsive.value<double>(
      context,
      mobile: double.infinity,
      tablet: 480,
      desktop: 440,
    );

    return Scaffold(
      appBar: leading != null
          ? AppBar(leading: leading, backgroundColor: Colors.transparent, elevation: 0)
          : null,
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: BoxConstraints(maxWidth: maxWidth),
            child: SingleChildScrollView(
              padding: EdgeInsets.symmetric(
                horizontal: AppDimensions.lg,
                vertical: AppDimensions.xl,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: AppTextStyles.h1),
                  if (subtitle != null) ...[
                    SizedBox(height: AppDimensions.xs),
                    Text(subtitle!, style: AppTextStyles.bodyMedium),
                  ],
                  SizedBox(height: AppDimensions.xl),
                  ...children,
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
