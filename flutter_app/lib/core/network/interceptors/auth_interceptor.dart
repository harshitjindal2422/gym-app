import 'package:dio/dio.dart';

import '../jwt_storage_service.dart';

/// Attaches the stored access token to outgoing requests.
/// Kept separate from DioClient so interceptors stay composable/testable.
class AuthInterceptor extends Interceptor {
  AuthInterceptor(this._jwtStorageService);

  final JwtStorageService _jwtStorageService;

  @override
  Future<void> onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    final token = await _jwtStorageService.accessToken;
    if (token != null && token.isNotEmpty) {
      options.headers['Authorization'] = 'Bearer $token';
    }
    handler.next(options);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    // TODO: on 401, trigger token refresh (using refreshToken) or force
    // logout via a callback/provider rather than importing router here.
    handler.next(err);
  }
}
