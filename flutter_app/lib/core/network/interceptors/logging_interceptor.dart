import 'package:dio/dio.dart';
import 'package:logger/logger.dart';

/// Logs requests/responses/errors in debug builds only.
/// Strip or gate this out of release builds if payloads are sensitive.
class LoggingInterceptor extends Interceptor {
  final Logger _logger = Logger();

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    _logger.i('➡️ ${options.method} ${options.uri}');
    handler.next(options);
  }

  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    _logger.i('✅ ${response.statusCode} ${response.requestOptions.uri}');
    handler.next(response);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    _logger.e('❌ ${err.requestOptions.uri}', error: err.message);
    handler.next(err);
  }
}
