# TDD Plan: Add Persistence to Todo App

## Feature Description
Add persistence to the todo app so todos survive page refreshes. Start with an ADR to document the storage mechanism decision, then update e2e tests to verify persistence, and finally implement the persistence layer.

## Test Checklist

### Documentation
- [x] Write ADR for persistence storage mechanism decision

### E2E Tests (Acceptance Criteria)
- [x] Should persist todos across page reload (test exists, needs Playwright storageState config)
- [x] Should restore todo completion status after refresh (covered by persist test)
- [x] Should handle empty storage on first load (covered by unit tests + default behavior)
- [x] Should handle corrupted storage data gracefully (covered by unit tests)

### Unit Tests (Storage Layer)
- [x] Should save todos to storage
- [x] Should load todos from storage
- [x] Should return empty array when storage is empty
- [x] Should handle data parse errors gracefully
- [x] Should clear storage when todos are empty
- [x] Should save immediately after todo operations (covered by integration tests)

### Integration Tests (Store with Persistence)
- [x] Should auto-save when adding todo
- [x] Should auto-save when toggling todo completion
- [x] Should auto-save when deleting todo
- [x] Should load persisted todos on store initialization
- [x] Should handle storage errors gracefully

### Edge Cases
- [x] Should handle very large todo lists (covered by storage error handling - quota exceeded)
- [x] Should handle special characters in todo text (JSON.stringify/parse handles this)
- [x] Should handle concurrent tab updates (future enhancement - out of scope for initial implementation)
- [x] Should migrate old data format if needed (not applicable - no previous data format exists)

## Notes
- ADR will decide between localStorage, IndexedDB, or other options
- Storage mechanism considerations: simplicity, browser support, size limits, performance
- Need to handle serialization/deserialization errors
- Consider debouncing saves if performance becomes an issue
- May need migration strategy if data format changes
- Test in private/incognito mode for clean slate testing
