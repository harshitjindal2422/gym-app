import 'package:dio/dio.dart';

import 'exceptions.dart';

/// Converts a caught DioException into a typed app exception.
/// Call this from data source catch blocks, e.g.:
///   } on DioException catch (e) { throw ErrorMapper.map(e); }
class ErrorMapper {
  ErrorMapper._();

  static Exception map(DioException e) {
    switch (e.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
      case DioExceptionType.connectionError:
        return NetworkException('Connection timed out. Please try again.');
      case DioExceptionType.badResponse:
        final status = e.response?.statusCode;
        if (status == 401 || status == 403) {
          return UnauthorizedException();
        }
        final message = e.response?.data is Map
            ? (e.response?.data['message'] ?? 'Server error').toString()
            : 'Server error';
        return ServerException(message);
      default:
        return ServerException(e.message ?? 'Unexpected error');
    }
  }
}
