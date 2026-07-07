import 'package:equatable/equatable.dart';

/// Pure domain object — no JSON/serialization logic here.
/// This is what viewmodels and usecases work with.
class UserEntity extends Equatable {
  const UserEntity({
    required this.id,
    required this.name,
    required this.email,
  });

  final String id;
  final String name;
  final String email;

  @override
  List<Object?> get props => [id, name, email];
}
