// Initialize the fail-closed, immutable monitoring scope before Router registers.
import './src/bootstrap/monitoring';
// Exactly one registration. Conditional root wrapping lives in app/_layout.tsx.
import 'expo-router/entry';
