import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../data/auth_providers.dart';
import '../../domain/usecases/forgot_password_usecase.dart';
import '../../domain/usecases/resend_otp_usecase.dart';
import '../../domain/usecases/reset_password_usecase.dart';
import '../../domain/usecases/verify_otp_usecase.dart';
import 'forgot_password_state.dart';

class ForgotPasswordNotifier extends StateNotifier<ForgotPasswordState> {
  ForgotPasswordNotifier(
    this._forgotPasswordUseCase,
    this._verifyOtpUseCase,
    this._resendOtpUseCase,
    this._resetPasswordUseCase,
  ) : super(const ForgotPasswordState());

  final ForgotPasswordUseCase _forgotPasswordUseCase;
  final VerifyOtpUseCase _verifyOtpUseCase;
  final ResendOtpUseCase _resendOtpUseCase;
  final ResetPasswordUseCase _resetPasswordUseCase;

  Future<void> sendOtp(String email) async {
    state = state.copyWith(step: ForgotPasswordStep.otpSending, email: email);

    final result = await _forgotPasswordUseCase(ForgotPasswordParams(email: email));

    result.fold(
      (failure) => state = state.copyWith(
        step: ForgotPasswordStep.error,
        errorMessage: failure.message,
      ),
      (_) => state = state.copyWith(step: ForgotPasswordStep.otpSent),
    );
  }

  Future<void> resendOtp() async {
    final email = state.email;
    if (email == null) return;

    final result = await _resendOtpUseCase(ResendOtpParams(email: email));

    result.fold(
      (failure) => state = state.copyWith(step: ForgotPasswordStep.error, errorMessage: failure.message),
      (_) => state = state.copyWith(step: ForgotPasswordStep.otpSent),
    );
  }

  Future<void> verifyOtp(String otp) async {
    final email = state.email;
    if (email == null) return;

    state = state.copyWith(step: ForgotPasswordStep.otpVerifying);

    final result = await _verifyOtpUseCase(VerifyOtpParams(email: email, otp: otp));

    result.fold(
      (failure) => state = state.copyWith(step: ForgotPasswordStep.error, errorMessage: failure.message),
      (resetToken) => state = state.copyWith(
        step: ForgotPasswordStep.otpVerified,
        resetToken: resetToken,
      ),
    );
  }

  Future<void> resetPassword(String newPassword) async {
    final email = state.email;
    final resetToken = state.resetToken;
    if (email == null || resetToken == null) return;

    state = state.copyWith(step: ForgotPasswordStep.resettingPassword);

    final result = await _resetPasswordUseCase(
      ResetPasswordParams(email: email, resetToken: resetToken, newPassword: newPassword),
    );

    result.fold(
      (failure) => state = state.copyWith(step: ForgotPasswordStep.error, errorMessage: failure.message),
      (_) => state = state.copyWith(step: ForgotPasswordStep.resetSuccess),
    );
  }

  void reset() => state = const ForgotPasswordState();
}

final forgotPasswordViewModelProvider =
    StateNotifierProvider.autoDispose<ForgotPasswordNotifier, ForgotPasswordState>((ref) {
  return ForgotPasswordNotifier(
    ref.watch(forgotPasswordUseCaseProvider),
    ref.watch(verifyOtpUseCaseProvider),
    ref.watch(resendOtpUseCaseProvider),
    ref.watch(resetPasswordUseCaseProvider),
  );
});
