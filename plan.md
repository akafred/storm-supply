# TDD Plan: Todo Reordering

## Feature Description
Implement the ability to reorder todos in the list using two methods:
1. **Drag and Drop** - Drag a todo item to a new position
2. **Arrow Buttons** - Move todos up/down using arrow buttons on each item

## Test Checklist

### Store Layer: Core Reordering Logic
- [x] Should move todo up by one position
- [x] Should not move first todo up (no-op)
- [x] Should move todo down by one position
- [x] Should not move last todo down (no-op)
- [x] Should move todo to specific index
- [x] Should handle moving to same index (no-op)
- [x] Should handle invalid todo id (no-op)
- [x] Should handle out-of-bounds target index (clamp to valid range)
- [ ] Should persist todos after reordering

### Component Layer: Button Controls
- [ ] Should render up arrow button on todo items
- [ ] Should render down arrow button on todo items
- [ ] Should disable up arrow on first item
- [ ] Should disable down arrow on last item
- [ ] Should emit move-up event when up arrow clicked
- [ ] Should emit move-down event when down arrow clicked
- [ ] Should call store moveTodoUp when move-up emitted
- [ ] Should call store moveTodoDown when move-down emitted

### Component Layer: Drag and Drop
- [ ] Should make todo items draggable
- [ ] Should add dragging visual state to item being dragged
- [ ] Should show drop target indicator when dragging over item
- [ ] Should emit reorder event with old and new indices on drop
- [ ] Should call store moveTodoToIndex on reorder event
- [ ] Should handle dragging item onto itself (no-op)
- [ ] Should clear drag state after drop completes
- [ ] Should clear drag state if drag is cancelled

## Notes

### Implementation Strategy
1. **Start with store layer** - Build core reordering logic with simple index-based operations
2. **Add button controls** - Simpler UI, establishes event flow patterns
3. **Add drag and drop** - More complex UI interactions

### Technical Considerations
- Todo order is determined by array index in `todos.value`
- Need to add `moveTodoUp()`, `moveTodoDown()`, and `moveTodoToIndex()` to store
- Button approach provides accessibility baseline
- Drag and drop enhances UX but requires HTML5 drag API
- Both methods should use same underlying store functions
- Persistence happens automatically via existing `saveTodos()` mechanism

### Accessibility
- Arrow buttons provide keyboard-accessible reordering
- Consider adding keyboard shortcuts (Alt+Up/Down) in future iteration
- Ensure drag and drop works with screen readers (ARIA attributes)

### Edge Cases to Consider
- Single todo in list (all operations should be no-op)
- Empty list (no operations possible)
- Rapid consecutive moves
- Drag and drop outside valid drop zones
