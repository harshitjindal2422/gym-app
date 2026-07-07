import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/presentation/widgets/forgot_password_screen.dart';
import '../../features/auth/presentation/widgets/login_screen.dart';
import '../../features/auth/presentation/widgets/otp_screen.dart';
import '../../features/auth/presentation/widgets/register_screen.dart';
import '../../features/auth/presentation/widgets/splash_screen.dart';
import 'route_names.dart';

/// Central GoRouter instance, exposed as a provider so redirect logic
/// can later watch auth state (e.g. ref.watch(authViewModelProvider)).
///
/// Auth screens (splash, login, register, forgot password, OTP) are
/// fully wired. Home is still a placeholder — build that feature next.
final appRouterProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: RouteNames.splash,
    debugLogDiagnostics: true,
    routes: [
      GoRoute(
        path: RouteNames.splash,
        name: 'splash',
        builder: (context, state) => const SplashScreen(),
      ),
      GoRoute(
        path: RouteNames.login,
        name: 'login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: RouteNames.register,
        name: 'register',
        builder: (context, state) => const RegisterScreen(),
      ),
      GoRoute(
        path: RouteNames.forgotPassword,
        name: 'forgotPassword',
        builder: (context, state) => const ForgotPasswordScreen(),
      ),
      GoRoute(
        path: RouteNames.otp,
        name: 'otp',
        builder: (context, state) => const OtpScreen(),
      ),
      GoRoute(
        path: RouteNames.home,
        name: 'home',
        builder: (context, state) => const _PlaceholderScreen(title: 'Home'),
      ),
    ],
    errorBuilder: (context, state) => const _PlaceholderScreen(title: 'Not Found'),
    // TODO: add `redirect:` here once you want route-guard behavior
    // beyond the splash-screen check, e.g. blocking /home when logged out.
  );
});

/// Temporary stand-in until the Home feature is built.
class _PlaceholderScreen extends StatelessWidget {
  const _PlaceholderScreen({required this.title});

  final String title;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('$title screen — TODO')),
    );
  }
}
