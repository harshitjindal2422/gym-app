/// Raw exceptions thrown by data sources (Dio, local storage, etc).
/// Repositories catch these and map them to Failure objects.
class ServerException implements Exception {
  ServerException([this.message = 'Server error']);
  final String message;
}

class NetworkException implements Exception {
  NetworkException([this.message = 'Network error']);
  final String message;
}

class CacheException implements Exception {
  CacheException([this.message = 'Cache error']);
  final String message;
}

class UnauthorizedException implements Exception {
  UnauthorizedException([this.message = 'Unauthorized']);
  final String message;
}
