import 'package:dartz/dartz.dart';
import 'package:equatable/equatable.dart';

import '../error/failures.dart';

/// Every domain usecase implements this — a single `call()` entry point
/// taking Params and returning Either<Failure, Type>.
/// Enforces one responsibility per usecase (Clean Architecture).
abstract class UseCase<Type, Params> {
  Future<Either<Failure, Type>> call(Params params);
}

/// Use when a usecase needs no parameters.
class NoParams extends Equatable {
  const NoParams();

  @override
  List<Object?> get props => [];
}
