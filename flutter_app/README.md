# Flutter App Architecture

MVVM + Clean Architecture, feature-first structure. Riverpod (state/DI), GoRouter
(navigation), Dio (networking). **No screens are implemented yet** — this is
pure scaffolding: theme, router, network client, error handling, base classes,
reusable widgets, and one fully-wired example feature (`auth`) showing the
pattern every future feature should follow.

## Layers, per feature

```
features/<feature>/
├── data/
│   ├── datasources/     # Dio calls, local storage — throws raw exceptions
│   ├── models/          # JSON (de)serialization, extends the domain entity
│   └── repositories/    # Implements the domain repository contract,
│                        # converts exceptions -> Failure (Either)
├── domain/
│   ├── entities/        # Pure business objects, no JSON/Dio/Flutter imports
│   ├── repositories/    # Abstract contracts (interfaces)
│   └── usecases/        # One class per action, single `call()` method
└── presentation/
    ├── viewmodels/       # Riverpod StateNotifier/Notifier + immutable State
    └── widgets/          # Feature-specific widgets (screens go here later)
```

Dependency rule: `presentation → domain ← data`. Domain never imports
data or presentation. Data implements domain's interfaces (dependency
inversion), so business logic is framework/network agnostic and testable.

## `core/` (shared across features)

| Folder | Purpose |
|---|---|
| `theme/` | `AppColors`, `AppTextStyles`, `AppDimensions`, `AppTheme` (light/dark `ThemeData`) |
| `router/` | `AppRouter` (GoRouter as a Provider) + `RouteNames` |
| `network/` | `DioClient` provider + interceptors (auth token, logging) + `ApiEndpoints` |
| `error/` | `Failure` types (domain), `Exception` types (data), `ErrorMapper` (Dio → exception) |
| `usecase/` | Base `UseCase<Type, Params>` abstraction + `NoParams` |
| `utils/` | `Responsive` / `ResponsiveBuilder`, `Validators` |
| `extensions/` | `BuildContext` shorthand (`context.theme`, `context.showSnackBar(...)`) |
| `widgets/` | Reusable primitives: `AppButton`, `AppTextField`, `AppLoadingIndicator`, `AppErrorView` |

## Full tree

```
lib/
├── main.dart
├── app.dart
├── core/
│   ├── constants/
│   ├── error/
│   │   ├── error_mapper.dart
│   │   ├── exceptions.dart
│   │   └── failures.dart
│   ├── extensions/
│   │   └── context_extensions.dart
│   ├── network/
│   │   ├── api_endpoints.dart
│   │   ├── dio_client.dart
│   │   └── interceptors/
│   │       ├── auth_interceptor.dart
│   │       └── logging_interceptor.dart
│   ├── router/
│   │   ├── app_router.dart
│   │   └── route_names.dart
│   ├── theme/
│   │   ├── app_colors.dart
│   │   ├── app_dimensions.dart
│   │   ├── app_text_styles.dart
│   │   └── app_theme.dart
│   ├── usecase/
│   │   └── usecase.dart
│   ├── utils/
│   │   ├── responsive.dart
│   │   └── validators.dart
│   └── widgets/
│       ├── app_button.dart
│       ├── app_error_view.dart
│       ├── app_loading_indicator.dart
│       └── app_text_field.dart
└── features/
    ├── auth/                          # fully wired example
    │   ├── data/
    │   │   ├── auth_providers.dart    # DI wiring
    │   │   ├── datasources/auth_remote_datasource.dart
    │   │   ├── models/user_model.dart
    │   │   └── repositories/auth_repository_impl.dart
    │   ├── domain/
    │   │   ├── entities/user_entity.dart
    │   │   ├── repositories/auth_repository.dart
    │   │   └── usecases/login_usecase.dart
    │   └── presentation/
    │       ├── viewmodels/auth_state.dart
    │       ├── viewmodels/auth_viewmodel.dart
    │       └── widgets/               # (empty — screens not built yet)
    └── home/                          # empty mirror, ready to fill in
        ├── data/{datasources,models,repositories}/
        ├── domain/{entities,repositories,usecases}/
        └── presentation/{viewmodels,widgets}/

test/
└── features/{auth,home}/

assets/
├── images/
├── icons/
└── fonts/
```

## Adding a new feature

1. Copy the `auth` folder structure, rename to your feature.
2. Define the domain entity + repository interface + usecase(s) first.
3. Implement the data layer (model, datasource, repository impl).
4. Wire providers in `<feature>_providers.dart`.
5. Build the ViewModel (`StateNotifier` + immutable state).
6. Add routes in `route_names.dart` / `app_router.dart` once screens exist.

## Next steps (not done here, on purpose)

- No screens/pages built yet — only the placeholder routes in `app_router.dart`.
- Run `flutter pub get` then `dart run build_runner build --delete-conflicting-outputs`
  if you add `@riverpod`/`freezed` codegen.
