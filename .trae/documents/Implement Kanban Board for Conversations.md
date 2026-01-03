# Implement Kanban Board for Conversations

I will implement a Kanban board feature that organizes conversations by their status (Open, Resolved, Pending, Snoozed). This will involve adding a new view, updating the sidebar, and integrating with the existing Vuex store.

## 1. Sidebar Integration
- **File**: `app/javascript/dashboard/components-next/sidebar/Sidebar.vue`
- **Action**: Add a "Kanban" menu item to the `menuItems` computed property.
- **Details**: 
  - Icon: `i-lucide-kanban` (or similar available icon).
  - Route: `kanban_view`.
  - Placement: Under the "Conversations" section or as a top-level item near "Inbox".

## 2. Routing
- **File**: `app/javascript/dashboard/routes/dashboard/dashboard.routes.js`
- **Action**: Add a new route definition for the Kanban board.
- **Path**: `/app/accounts/:accountId/kanban`
- **Name**: `kanban_view`
- **Component**: `KanbanView` (new file).

## 3. New Components
I will create the following components in `app/javascript/dashboard/routes/dashboard/kanban/`:

### `KanbanView.vue`
- **Responsibility**: Main container and data fetching.
- **Logic**:
  - On mount, clear existing conversations in the store.
  - Fetch conversations for all statuses (`open`, `resolved`, `pending`, `snoozed`) to populate the board.
  - Use `Promise.all` to fetch data in parallel.

### `KanbanBoard.vue`
- **Responsibility**: Render the columns and handle drag-and-drop.
- **Props**: None (uses store data).
- **Structure**: Flex container with 4 columns.
- **State**: Computed properties for each status group (e.g., `openConversations`, `resolvedConversations`) derived from `store.state.conversations.allConversations`.
- **Drag & Drop**:
  - Use `vuedraggable`.
  - Handle `change` events to detect when a card is dropped into a new column.
  - Dispatch `toggleStatus` action to update the conversation status.

### `KanbanColumn.vue`
- **Responsibility**: Render a single status column.
- **Props**: `title`, `status`, `conversations`.
- **UI**: Header with count, scrollable list of cards.

### `KanbanCard.vue` (Optional/Wrapper)
- **Responsibility**: Wrapper for `ConversationCard` to ensure it fits the column layout.
- **Content**: Reuses `app/javascript/dashboard/components-next/Conversation/ConversationCard/ConversationCard.vue`.

## 4. State Management
- Use the existing `conversations` module in Vuex.
- **Fetching**: Use `ConversationApi.get` or `fetchAllConversations` action.
- **Updating**: Use `toggleStatus` action.
- **Data**: Rely on `allConversations` array in the store, filtering it locally in the Kanban board to separate into columns.

## 5. Visuals & Performance
- **Styling**: Use Tailwind CSS to match the existing dashboard design (backgrounds, borders, spacing).
- **Loading**: Show a loading state while fetching initial data.
- **Optimization**: Use the existing store's deduplication logic.
