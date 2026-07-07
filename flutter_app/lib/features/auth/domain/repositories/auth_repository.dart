import 'package:dartz/dartz.dart';

import '../../../../core/error/failures.dart';
import '../entities/user_entity.dart';

/// Domain-layer contract. The data layer provides the concrete
/// implementation; usecases and viewmodels depend only on this.
abstract class AuthRepository {
  Future<Either<Failure, UserEntity>> login({
    required String email,
    required String password,
  });

  Future<Either<Failure, UserEntity>> register({
    required String name,
    required String email,
    required String password,
  });

  Future<Either<Failure, void>> logout();

  Future<Either<Failure, void>> forgotPassword({required String email});

  /// Returns the reset token to be used in [resetPassword].
  Future<Either<Failure, String>> verifyOtp({required String email, required String otp});

  Future<Either<Failure, void>> resendOtp({required String email});

  Future<Either<Failure, void>> resetPassword({
    required String email,
    required String resetToken,
    required String newPassword,
  });
}
