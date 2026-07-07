import 'package:dartz/dartz.dart';
import 'package:equatable/equatable.dart';

import '../../../../core/error/failures.dart';
import '../../../../core/usecase/usecase.dart';
import '../repositories/auth_repository.dart';

class ResendOtpUseCase implements UseCase<void, ResendOtpParams> {
  ResendOtpUseCase(this._repository);

  final AuthRepository _repository;

  @override
  Future<Either<Failure, void>> call(ResendOtpParams params) {
    return _repository.resendOtp(email: params.email);
  }
}

class ResendOtpParams extends Equatable {
  const ResendOtpParams({required this.email});

  final String email;

  @override
  List<Object?> get props => [email];
}
