# platform

Platform-specific implementations using React Native's `.ios.ts` / `.android.ts` file resolution.

- `platformConfig.*`: Dev loopback hosts (`10.0.2.2` vs `localhost`), keyboard behavior, Apple Sign-In capability, and native Maps URLs.
- `shadow.*`: iOS `shadow*` props vs Android `elevation`.
- `backExit.*`: Android double-back-to-exit hook (no-op on iOS).
- `googlePlayServices.*`: Android Google Play Services verification (no-op on iOS).

