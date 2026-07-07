import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/extensions/context_extensions.dart';
import '../../../../core/router/route_names.dart';
import '../../../../core/theme/app_dimensions.dart';
import '../../../../core/theme/app_text_styles.dart';
import '../../../../core/widgets/app_button.dart';
import '../../../../core/widgets/app_otp_input.dart';
import '../../../../core/widgets/app_text_field.dart';
import '../viewmodels/forgot_password_state.dart';
import '../viewmodels/forgot_password_viewmodel.dart';
import 'auth_scaffold.dart';

/// Handles OTP entry, resend-with-cooldown, and — once verified —
/// the new-password step, all driven by ForgotPasswordNotifier's step.
class OtpScreen extends ConsumerStatefulWidget {
  const OtpScreen({super.key});

  @override
  ConsumerState<OtpScreen> createState() => _OtpScreenState();
}

class _OtpScreenState extends ConsumerState<OtpScreen> {
  final _newPasswordFormKey = GlobalKey<FormState>();
  final _newPasswordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();
  bool _obscurePassword = true;

  String _otp = '';
  Timer? _cooldownTimer;
  int _secondsLeft = 30;

  @override
  void initState() {
    super.initState();
    _startCooldown();
  }

  void _startCooldown() {
    _secondsLeft = 30;
    _cooldownTimer?.cancel();
    _cooldownTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_secondsLeft == 0) {
        timer.cancel();
      } else {
        setState(() => _secondsLeft--);
      }
    });
  }

  @override
  void dispose() {
    _cooldownTimer?.cancel();
    _newPasswordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    ref.listen<ForgotPasswordState>(forgotPasswordViewModelProvider, (previous, next) {
      if (next.step == ForgotPasswordStep.error && next.errorMessage != null) {
        context.showSnackBar(next.errorMessage!, isError: true);
      } else if (next.step == ForgotPasswordStep.otpSent &&
          previous?.step == ForgotPasswordStep.otpSending) {
        // resend triggered from this screen
        _startCooldown();
        context.showSnackBar('Code resent');
      } else if (next.step == ForgotPasswordStep.resetSuccess) {
        context.showSnackBar('Password reset. Please log in.');
        context.go(RouteNames.login);
      }
    });

    final state = ref.watch(forgotPasswordViewModelProvider);
    final maskedEmail = _maskEmail(state.email ?? '');

    final isVerifying = state.step == ForgotPasswordStep.otpVerifying;
    final isVerified = state.step == ForgotPasswordStep.otpVerified ||
        state.step == ForgotPasswordStep.resettingPassword;
    final isResetting = state.step == ForgotPasswordStep.resettingPassword;

    return AuthScaffold(
      title: isVerified ? 'Set new password' : 'Verify code',
      subtitle: isVerified
          ? 'Your new password must be different from previous ones'
          : 'Enter the 6-digit code sent to $maskedEmail',
      leading: BackButton(onPressed: () => context.pop()),
      children: isVerified
          ? [
              Form(
                key: _newPasswordFormKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    AppTextField(
                      label: 'New password',
                      controller: _newPasswordController,
                      obscureText: _obscurePassword,
                      validator: (v) =>
                          (v == null || v.length < 8) ? 'At least 8 characters required' : null,
                      suffixIcon: IconButton(
                        icon: Icon(_obscurePassword ? Icons.visibility_off : Icons.visibility),
                        onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                      ),
                    ),
                    SizedBox(height: AppDimensions.md),
                    AppTextField(
                      label: 'Confirm new password',
                      controller: _confirmPasswordController,
                      obscureText: _obscurePassword,
                      validator: (v) =>
                          v != _newPasswordController.text ? 'Passwords do not match' : null,
                    ),
                    SizedBox(height: AppDimensions.lg),
                    AppButton(
                      label: 'Reset Password',
                      isLoading: isResetting,
                      onPressed: () {
                        if (!_newPasswordFormKey.currentState!.validate()) return;
                        ref
                            .read(forgotPasswordViewModelProvider.notifier)
                            .resetPassword(_newPasswordController.text);
                      },
                    ),
                  ],
                ),
              ),
            ]
          : [
              AppOtpInput(
                length: 6,
                onChanged: (value) => setState(() => _otp = value),
              ),
              SizedBox(height: AppDimensions.lg),
              AppButton(
                label: 'Verify',
                isLoading: isVerifying,
                isEnabled: _otp.length == 6,
                onPressed: () =>
                    ref.read(forgotPasswordViewModelProvider.notifier).verifyOtp(_otp),
              ),
              SizedBox(height: AppDimensions.md),
              Center(
                child: _secondsLeft > 0
                    ? Text('Resend code in $_secondsLeft s', style: AppTextStyles.bodySmall)
                    : TextButton(
                        onPressed: () =>
                            ref.read(forgotPasswordViewModelProvider.notifier).resendOtp(),
                        child: const Text('Resend code'),
                      ),
              ),
            ],
    );
  }

  String _maskEmail(String email) {
    final parts = email.split('@');
    if (parts.length != 2 || parts[0].isEmpty) return email;
    final name = parts[0];
    final visible = name.length <= 2 ? name : name.substring(0, 2);
    return '$visible***@${parts[1]}';
  }
}
