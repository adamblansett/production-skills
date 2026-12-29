---
name: flutter-offline-sync-guard
description: >-
  Build and audit offline-first Flutter apps using Drift/SQLite, Riverpod,
  persistent outbox queues, idempotent mutations, deterministic conflict
  resolution, and conditional native/WASM web database imports.
---

# Flutter Offline-First Sync Guard

Enforce every rule below when designing, modifying, or auditing offline-first Flutter repositories, Drift databases, sync engines, and cross-platform (mobile + web) builds.

## 1. Mandatory Outbox & Sync Durability Rules

1. **Write locally first inside a single Drift transaction:** Persist domain entity mutations and the corresponding outbox queue entry atomically so crashes never lose user edits or enqueue phantom sync jobs.
2. **Attach deterministic idempotency keys to every queued mutation:** Send `Idempotency-Key` (UUIDv4 generated at enqueue time, never on retry) so network timeouts and duplicate ACK-loss retries never duplicate server records.
3. **Bound retries with exponential backoff + jitter and a Dead-Letter Queue (DLQ):** Separate retryable failures (5xx, timeout, offline) from fatal 4xx errors. Move exhausted mutations to a visible DLQ where users can inspect, retry, or discard safely instead of silently dropping data.
4. **Use deterministic conflict resolution with an explicit diff path:** Choose `lastWriteWins`, `serverWins`, `clientWins`, or field-level merge explicitly using hybrid logical clocks (HLC) or server version numbers — never raw uncalibrated device wall-clock timestamps alone. Surface unmerged conflicts in a user-facing diff/resolution UI.
5. **Never block the UI on network reachability:** Drive screens purely from reactive local Drift streams (`watch()`) via Riverpod providers, triggering background sync on reconnect, app resume, and user pull-to-refresh.

## 2. Cross-Platform Native + Web (WASM) Safety

- Never import `dart:io` or `package:drift/native.dart` directly inside shared database or core domain files. Use Dart conditional exports:
  ```dart
  export 'connection_stub.dart'
      if (dart.library.ffi) 'connection_native.dart'
      if (dart.library.js_interop) 'connection_web.dart';
  ```
- On web (`connection_web.dart`), use `package:drift/wasm.dart` (`WasmDatabase.open` with `DriftWebOptions`) instead of deprecated `drift/web.dart`.

## 3. Verification Gate

- Include an `AppDatabase.inMemory()` unit test exercising migrations, outbox persistence, retry/DLQ transitions, and conflict resolution.
- Run `flutter analyze`, `flutter test`, and `flutter build web --release` (confirming clean WASM dry run) before marking offline sync changes done.
