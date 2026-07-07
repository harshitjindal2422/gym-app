import 'package:flutter/material.dart';

/// Standard loading spinner. Swap the implementation here (e.g. to a
/// Lottie/shimmer animation) and it updates everywhere it's used.
class AppLoadingIndicator extends StatelessWidget {
  const AppLoadingIndicator({super.key, this.size = 32});

  final double size;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: SizedBox(
        height: size,
        width: size,
        child: const CircularProgressIndicator(strokeWidth: 3),
      ),
    );
  }
}
