<script setup>
import { ref, onMounted, computed, reactive } from 'vue';
import { useStore } from 'vuex';
import { useI18n } from 'vue-i18n';
import { useAlert } from 'dashboard/composables';
import ConversationApi from 'dashboard/api/inbox/conversation';
import { buildConversationList } from 'dashboard/store/modules/conversations/helpers/actionHelpers';
import KanbanBoard from './KanbanBoard.vue';

const store = useStore();
const { t } = useI18n();
const isLoading = reactive({
  open: false,
  resolved: false,
  pending: false,
  snoozed: false,
});

const pageMeta = reactive({
  open: { page: 0, endReached: false },
  resolved: { page: 0, endReached: false },
  pending: { page: 0, endReached: false },
  snoozed: { page: 0, endReached: false },
});

const processingConversations = ref(new Set());
const refreshKey = ref(0);

const allConversations = computed(
  () => store.state.conversations.allConversations
);

const hasLoadingState = computed(() => Object.values(isLoading).some(Boolean));

const fetchConversations = async status => {
  if (isLoading[status] || pageMeta[status].endReached) return;

  isLoading[status] = true;
  const page = pageMeta[status].page + 1;

  try {
    const params = {
      status,
      assignee_type: 'all',
      page,
    };

    const { data } = await ConversationApi.get(params);
    const { payload } = data.data;

    const context = {
      commit: store.commit,
      dispatch: store.dispatch,
    };

    buildConversationList(context, params, data.data, `kanban-${status}`);

    pageMeta[status].page = page;
    if (payload.length === 0) {
      pageMeta[status].endReached = true;
    }
  } catch (error) {
    // Ignore error
  } finally {
    isLoading[status] = false;
  }
};

const fetchMoreConversations = status => {
  fetchConversations(status);
};

const updateStatus = async ({ conversationId, status }) => {
  if (processingConversations.value.has(conversationId)) {
    return;
  }

  processingConversations.value.add(conversationId);
  const maxRetries = 3;
  let attempt = 0;
  let success = false;

  while (attempt < maxRetries && !success) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await store.dispatch('conversations/toggleStatus', {
        conversationId,
        status,
      });
      success = true;
    } catch (error) {
      attempt += 1;
      if (attempt < maxRetries) {
        // eslint-disable-next-line no-await-in-loop, no-loop-func
        await new Promise(resolve => {
          setTimeout(resolve, 500 * 2 ** (attempt - 1));
        });
      } else {
        useAlert('Failed to update conversation status. Reverting changes.');

        refreshKey.value += 1;
      }
    }
  }

  processingConversations.value.delete(conversationId);
};

onMounted(() => {
  store.dispatch('conversations/emptyAllConversations');
  ['open', 'resolved', 'pending', 'snoozed'].forEach(status => {
    fetchConversations(status);
  });
});
</script>

<template>
  <div
    class="flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-slate-900"
  >
    <div
      class="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
    >
      <h1 class="text-xl font-semibold text-slate-800 dark:text-slate-100">
        {{ t('KANBAN.TITLE') }}
      </h1>
      <div v-if="hasLoadingState" class="text-sm text-slate-500">
        {{ t('COMMON.LOADING') }}
      </div>
    </div>
    <div class="flex-1 overflow-x-auto overflow-y-hidden">
      <KanbanBoard
        :conversations="allConversations"
        :is-loading="isLoading"
        :processing-conversations="processingConversations"
        :refresh-key="refreshKey"
        @update-status="updateStatus"
        @load-more="fetchMoreConversations"
      />
    </div>
  </div>
</template>
