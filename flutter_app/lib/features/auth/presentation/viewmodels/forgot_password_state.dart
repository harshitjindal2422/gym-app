import 'package:equatable/equatable.dart';

enum ForgotPasswordStep {
  enterEmail,
  otpSending,
  otpSent,
  otpVerifying,
  otpVerified,
  resettingPassword,
  resetSuccess,
  error,
}

/// Immutable state driving ForgotPasswordScreen -> OtpScreen -> (reset).
/// A single notifier owns the whole flow so screens don't need to pass
/// intermediate results (email, resetToken) through route args manually.
class ForgotPasswordState extends Equatable {
  const ForgotPasswordState({
    this.step = ForgotPasswordStep.enterEmail,
    this.email,
    this.resetToken,
    this.errorMessage,
  });

  final ForgotPasswordStep step;
  final String? email;
  final String? resetToken;
  final String? errorMessage;

  ForgotPasswordState copyWith({
    ForgotPasswordStep? step,
    String? email,
    String? resetToken,
    String? errorMessage,
  }) {
    return ForgotPasswordState(
      step: step ?? this.step,
      email: email ?? this.email,
      resetToken: resetToken ?? this.resetToken,
      errorMessage: errorMessage,
    );
  }

  @override
  List<Object?> get props => [step, email, resetToken, errorMessage];
}
