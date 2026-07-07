import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/extensions/context_extensions.dart';
import '../../../../core/router/route_names.dart';
import '../../../../core/theme/app_dimensions.dart';
import '../../../../core/utils/validators.dart';
import '../../../../core/widgets/app_button.dart';
import '../../../../core/widgets/app_text_field.dart';
import '../viewmodels/forgot_password_state.dart';
import '../viewmodels/forgot_password_viewmodel.dart';
import 'auth_scaffold.dart';

class ForgotPasswordScreen extends ConsumerStatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  ConsumerState<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends ConsumerState<ForgotPasswordScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();

  @override
  void dispose() {
    _emailController.dispose();
    super.dispose();
  }

  void _submit() {
    if (!_formKey.currentState!.validate()) return;
    ref.read(forgotPasswordViewModelProvider.notifier).sendOtp(_emailController.text.trim());
  }

  @override
  Widget build(BuildContext context) {
    ref.listen<ForgotPasswordState>(forgotPasswordViewModelProvider, (previous, next) {
      if (next.step == ForgotPasswordStep.error && next.errorMessage != null) {
        context.showSnackBar(next.errorMessage!, isError: true);
      } else if (next.step == ForgotPasswordStep.otpSent) {
        context.push(RouteNames.otp);
      }
    });

    final state = ref.watch(forgotPasswordViewModelProvider);
    final isLoading = state.step == ForgotPasswordStep.otpSending;

    return AuthScaffold(
      title: 'Forgot password?',
      subtitle: "Enter your email and we'll send you a verification code",
      leading: BackButton(onPressed: () => context.pop()),
      children: [
        Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              AppTextField(
                label: 'Email',
                hint: 'you@example.com',
                controller: _emailController,
                keyboardType: TextInputType.emailAddress,
                validator: Validators.email,
              ),
              SizedBox(height: AppDimensions.lg),
              AppButton(label: 'Send Code', onPressed: _submit, isLoading: isLoading),
            ],
          ),
        ),
      ],
    );
  }
}
