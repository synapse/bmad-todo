---
stepsCompleted: [layout, components, interactions, responsive, accessibility]
inputDocuments: [product-brief.md, prd.md]
date: 2026-03-16
author: Cristian_Barlutiu
---

# UX Design Specification - BMAD Todo App

**Author:** Cristian_Barlutiu
**Date:** 2026-03-16

---

## 1. Layout Structure

### Page Layout

```
+--------------------------------------------------+
|  Header: "BMAD Todo App" + todo count badge       |
+--------------------------------------------------+
|  Add Todo Form (collapsible card)                 |
|  [Title] [Description] [Priority] [Due] [Submit] |
+--------------------------------------------------+
|  Filter Bar                                       |
|  [Status: All|Pending|Completed] [Sort: ▼]       |
+--------------------------------------------------+
|  Todo List                                        |
|  ┌──────────────────────────────────────────────┐ |
|  │ ☐ Todo Title          Priority  Due  [✎] [🗑] │ |
|  │   Description text...                        │ |
|  ├──────────────────────────────────────────────┤ |
|  │ ☑ Completed Todo       Low      --   [✎] [🗑] │ |
|  │   Description text...  (muted/strikethrough) │ |
|  └──────────────────────────────────────────────┘ |
+--------------------------------------------------+
|  Empty State (when no todos)                      |
|  "No todos yet! Create your first one above."     |
+--------------------------------------------------+
```

### Responsive Breakpoints

- **Mobile** (< 640px): Single column, stacked form fields, compact todo cards
- **Tablet** (640-1024px): Form fields in 2-column grid
- **Desktop** (> 1024px): Max-width container (768px), centered, form fields in row

## 2. Component Specifications

### 2.1 Header

- App title "BMAD Todo App" in h1
- Badge showing total todo count and completed count
- Fixed at top of viewport

### 2.2 TodoForm

- Card with subtle border and shadow
- Fields:
  - Title (text input, required, placeholder: "What needs to be done?")
  - Description (textarea, optional, placeholder: "Add details...")
  - Priority (select: Low / Medium / High, default: Medium)
  - Due Date (date input, optional)
- Submit button: "Add Todo" (primary color, disabled when title is empty)
- Inline validation: show error message below title field if submitted empty
- On success: clear form, show brief success indicator

### 2.3 FilterBar

- Horizontal bar below the form
- Status filter: segmented button group (All / Pending / Completed)
- Sort dropdown: "Sort by" with options (Date Created, Priority, Due Date) and order toggle (Asc/Desc)
- Active filters visually highlighted

### 2.4 TodoItem

- Card layout with left checkbox, content center, actions right
- **Checkbox:** Large touch target (44x44px minimum), toggles status
- **Content:** Title (bold), description (muted, truncated to 2 lines), priority badge, due date
- **Priority Badge:** Color-coded (High: red, Medium: amber, Low: green)
- **Due Date:** Show relative date, highlight overdue in red
- **Actions:** Edit (pencil icon) and Delete (trash icon) buttons
- **Completed State:** Muted opacity, strikethrough title, checkbox filled

### 2.5 TodoItem Edit Mode

- Inline editing: TodoItem expands to show editable fields
- Pre-filled with current values
- Save and Cancel buttons replace Edit/Delete
- Escape key cancels, Enter in title saves

### 2.6 EmptyState

- Centered illustration area (simple SVG or text art)
- "No todos yet!" heading
- "Create your first todo using the form above." subtext
- Subtle animation or icon to draw attention

### 2.7 ErrorBoundary

- Catches rendering errors gracefully
- Shows friendly error message with "Try Again" button
- API errors shown as toast/banner at top of list

## 3. Interaction Patterns

### Create Todo

1. User types in title field -> submit button enables
2. User clicks "Add Todo" or presses Enter
3. Button shows loading spinner briefly
4. On success: form clears, new todo animates into list at top
5. On error: error banner appears above the list

### Toggle Status

1. User clicks checkbox on a todo
2. Optimistic update: UI updates immediately
3. API call fires in background
4. On failure: revert UI, show error toast

### Edit Todo

1. User clicks edit icon
2. TodoItem transitions to edit mode (expand animation)
3. User modifies fields
4. User clicks Save or presses Enter
5. Item transitions back to view mode with updated values

### Delete Todo

1. User clicks delete icon
2. Confirmation dialog appears: "Delete this todo?"
3. User confirms -> todo animates out of list
4. On API failure: todo reappears, error shown

### Keyboard Navigation

- Tab through: form fields -> submit button -> filter controls -> todo items
- Within todo item: Tab to checkbox, edit button, delete button
- Enter activates focused button
- Escape closes edit mode or confirmation dialog

## 4. Color & Typography

### Colors (Tailwind)

- **Primary:** Blue-600 (actions, links, active states)
- **Success:** Green-600 (completed badge)
- **Warning:** Amber-500 (medium priority)
- **Danger:** Red-600 (high priority, delete, overdue)
- **Neutral:** Gray-50 (background), Gray-100 (cards), Gray-700 (text), Gray-400 (muted text)

### Typography

- **Title:** text-2xl font-bold (header)
- **Todo Title:** text-lg font-semibold
- **Body:** text-base
- **Muted/Description:** text-sm text-gray-500
- **Font Family:** System font stack (Inter if available)

## 5. Accessibility Specifications

- All interactive elements have visible focus rings (ring-2 ring-blue-500)
- Form inputs have associated `<label>` elements
- Status changes announced via `aria-live="polite"` region
- Delete confirmation is a proper dialog with `role="alertdialog"`
- Priority badges have `aria-label` for screen readers
- Color is never the sole indicator of state (icons + text accompany colors)
- Minimum touch target size: 44x44px
- Contrast ratio >= 4.5:1 for normal text, >= 3:1 for large text
