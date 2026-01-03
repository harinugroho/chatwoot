<script setup>
import KanbanColumn from './KanbanColumn.vue';

const props = defineProps({
  conversations: {
    type: Array,
    default: () => [],
  },
  isLoading: {
    type: Object,
    default: () => ({}),
  },
  processingConversations: {
    type: Set,
    default: () => new Set(),
  },
  refreshKey: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(['updateStatus', 'loadMore']);

const columns = [
  { title: 'Pending', status: 'pending' },
  { title: 'Open', status: 'open' },
  { title: 'Resolved', status: 'resolved' },
  { title: 'Snoozed', status: 'snoozed' },
];

const getConversationsByStatus = status => {
  return props.conversations.filter(c => c.status === status);
};

const onUpdateStatus = payload => {
  emit('updateStatus', payload);
};

const onLoadMore = status => {
  emit('loadMore', status);
};
</script>

<template>
  <div class="flex h-full gap-4 p-4 overflow-x-auto">
    <KanbanColumn
      v-for="column in columns"
      :key="column.status"
      :title="column.title"
      :status="column.status"
      :conversations="getConversationsByStatus(column.status)"
      :is-loading="isLoading[column.status]"
      :processing-items="Array.from(processingConversations)"
      :refresh-key="refreshKey"
      @update-status="onUpdateStatus"
      @load-more="onLoadMore"
    />
  </div>
</template>
