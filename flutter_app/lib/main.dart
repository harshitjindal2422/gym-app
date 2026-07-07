import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'app.dart';

/// App bootstrap entry point.
/// Keep this file free of business logic — it only wires up
/// the ProviderScope and hands off to [App].
Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // TODO: initialize services that must be ready before runApp
  // e.g. local storage, secure storage, crash reporting, env config.

  runApp(
    const ProviderScope(
      child: App(),
    ),
  );
}
