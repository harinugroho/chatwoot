<script setup>
import { ref, watch } from 'vue';
import Draggable from 'vuedraggable';
import KanbanCard from './KanbanCard.vue';
import { useIntersectionObserver } from '@vueuse/core';

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
  },
  conversations: {
    type: Array,
    default: () => [],
  },
  isLoading: {
    type: Boolean,
    default: false,
  },
  processingItems: {
    type: Array,
    default: () => [],
  },
  refreshKey: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(['updateStatus', 'loadMore']);

const localConversations = ref([]);
const containerRef = ref(null);
const loadMoreTrigger = ref(null);

watch(
  () => props.conversations,
  newVal => {
    localConversations.value = [...newVal];
  },
  { immediate: true, deep: true }
);

// Also reset localConversations when refreshKey changes
watch(
  () => props.refreshKey,
  () => {
    localConversations.value = [...props.conversations];
  }
);

const onChange = event => {
  if (event.added) {
    emit('updateStatus', {
      conversationId: event.added.element.id,
      status: props.status,
    });
  }
};

useIntersectionObserver(
  loadMoreTrigger,
  ([{ isIntersecting }]) => {
    if (isIntersecting && !props.isLoading) {
      emit('loadMore', props.status);
    }
  },
  { threshold: 0.1 }
);
</script>

<template>
  <div
    class="flex flex-col flex-shrink-0 w-80 h-full bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700"
  >
    <div
      class="p-3 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-white dark:bg-slate-900"
    >
      <h3 class="font-medium text-slate-700 dark:text-slate-200 capitalize">
        {{ title }}
      </h3>
      <span
        class="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
      >
        {{ conversations.length }}
      </span>
    </div>

    <div
      ref="containerRef"
      class="flex-1 p-2 overflow-y-auto min-h-0 custom-scrollbar"
    >
      <Draggable
        v-model="localConversations"
        :group="{ name: 'conversations' }"
        item-key="id"
        class="flex flex-col gap-2 min-h-full pb-2"
        :animation="200"
        ghost-class="ghost-card"
        @change="onChange"
      >
        <template #item="{ element }">
          <div
            class="bg-white dark:bg-slate-900 rounded shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing"
          >
            <KanbanCard
              :conversation="element"
              :is-processing="processingItems.includes(element.id)"
            />
          </div>
        </template>
      </Draggable>

      <div v-if="isLoading" class="flex justify-center py-2">
        <!-- Simple loading spinner -->
        <svg
          class="animate-spin h-5 w-5 text-slate-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      </div>
      <!-- Intersection target for infinite scroll -->
      <div ref="loadMoreTrigger" class="h-4 w-full" />
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 4px;
}
.ghost-card {
  opacity: 0.5;
  background: #f1f5f9;
}
</style>
