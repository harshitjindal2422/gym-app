import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/network/jwt_storage_service.dart';
import '../../../../core/usecase/usecase.dart';
import '../../data/auth_providers.dart';
import '../../domain/usecases/login_usecase.dart';
import '../../domain/usecases/logout_usecase.dart';
import '../../domain/usecases/register_usecase.dart';
import 'auth_state.dart';

/// The "VM" in MVVM for session state (login/register/logout).
/// Screens watch [authViewModelProvider] and call methods on it —
/// they never talk to usecases/repositories directly.
class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier(this._loginUseCase, this._registerUseCase, this._logoutUseCase)
      : super(const AuthState());

  final LoginUseCase _loginUseCase;
  final RegisterUseCase _registerUseCase;
  final LogoutUseCase _logoutUseCase;

  Future<void> login({required String email, required String password}) async {
    state = state.copyWith(status: AuthStatus.loading);

    final result = await _loginUseCase(LoginParams(email: email, password: password));

    result.fold(
      (failure) => state = state.copyWith(status: AuthStatus.error, errorMessage: failure.message),
      (user) => state = state.copyWith(status: AuthStatus.success, user: user),
    );
  }

  Future<void> register({
    required String name,
    required String email,
    required String password,
  }) async {
    state = state.copyWith(status: AuthStatus.loading);

    final result = await _registerUseCase(
      RegisterParams(name: name, email: email, password: password),
    );

    result.fold(
      (failure) => state = state.copyWith(status: AuthStatus.error, errorMessage: failure.message),
      (user) => state = state.copyWith(status: AuthStatus.success, user: user),
    );
  }

  Future<void> logout() async {
    state = state.copyWith(status: AuthStatus.loading);
    await _logoutUseCase(const NoParams());
    state = const AuthState();
  }

  /// Clears a transient error so a screen can dismiss its error banner.
  void clearError() {
    if (state.status == AuthStatus.error) {
      state = state.copyWith(status: AuthStatus.initial);
    }
  }
}

final authViewModelProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(
    ref.watch(loginUseCaseProvider),
    ref.watch(registerUseCaseProvider),
    ref.watch(logoutUseCaseProvider),
  );
});

/// One-shot check used by the splash screen to decide initial route.
final hasValidSessionProvider = FutureProvider<bool>((ref) {
  return ref.watch(jwtStorageServiceProvider).hasValidSession;
});
