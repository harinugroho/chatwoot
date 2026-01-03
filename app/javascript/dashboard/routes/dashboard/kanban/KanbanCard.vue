<script setup>
import { computed } from 'vue';
import { useStore } from 'vuex';
import { useI18n } from 'vue-i18n';
import { useRouter, useRoute } from 'vue-router';
import { frontendURL, conversationUrl } from 'dashboard/helper/URLHelper.js';
import { useMessageFormatter } from 'shared/composables/useMessageFormatter';
import { dynamicTime, shortTimestamp } from 'shared/helpers/timeHelper';
import { getInboxIconByType } from 'dashboard/helper/inbox';

import Avatar from 'dashboard/components-next/avatar/Avatar.vue';
import Icon from 'dashboard/components-next/icon/Icon.vue';
import CardPriorityIcon from 'dashboard/components-next/Conversation/ConversationCard/CardPriorityIcon.vue';

const props = defineProps({
  conversation: {
    type: Object,
    required: true,
  },
  isProcessing: {
    type: Boolean,
    default: false,
  },
});

const store = useStore();
const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const { getPlainText } = useMessageFormatter();

const contact = computed(() => props.conversation.meta?.sender || {});
const inbox = computed(() =>
  store.getters['inboxes/getInbox'](props.conversation.inbox_id)
);

const currentContactName = computed(
  () => contact.value.name || contact.value.availableName
);
const currentContactThumbnail = computed(() => contact.value.thumbnail);
const currentContactStatus = computed(() => contact.value.availabilityStatus);

const lastNonActivityMessageContent = computed(() => {
  const { lastNonActivityMessage = {}, customAttributes = {} } =
    props.conversation;
  const { email: { subject } = {} } = customAttributes;
  return getPlainText(
    subject || lastNonActivityMessage?.content || t('CHAT_LIST.NO_CONTENT')
  );
});

const timestamp = computed(() => {
  const time = props.conversation.timestamp;
  return time ? shortTimestamp(dynamicTime(time)) : '';
});

const inboxName = computed(() => inbox.value?.name);
const inboxIcon = computed(() => {
  if (!inbox.value) return '';
  const { channelType, medium } = inbox.value;
  return getInboxIconByType(channelType, medium);
});

const conversationId = computed(() => props.conversation.id);
const priority = computed(() => props.conversation.priority);

const onCardClick = e => {
  const accountId = route.params.accountId || store.getters.getCurrentAccountId;
  const id = props.conversation.id;

  if (e.metaKey || e.ctrlKey) {
    const path = frontendURL(
      conversationUrl({
        accountId,
        id,
      })
    );
    window.open(
      window.chatwootConfig.hostURL + path,
      '_blank',
      'noopener noreferrer nofollow'
    );
    return;
  }

  router.push({
    name: 'inbox_conversation',
    params: {
      accountId,
      conversation_id: id,
    },
  });
};
</script>

<template>
  <div
    class="kanban-card-wrapper relative bg-white dark:bg-slate-900 p-3 rounded hover:shadow-md transition-shadow cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
    role="button"
    @click="onCardClick"
  >
    <div
      :class="{ 'opacity-50 pointer-events-none': isProcessing }"
      class="flex flex-col gap-2"
    >
      <!-- Header: Avatar + Name + Time -->
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2 overflow-hidden">
          <Avatar
            :name="currentContactName"
            :src="currentContactThumbnail"
            :size="24"
            :status="currentContactStatus"
            rounded-full
          />
          <h4
            class="text-sm font-medium truncate text-slate-800 dark:text-slate-100"
          >
            {{ currentContactName }}
          </h4>
        </div>
        <span class="text-xs text-slate-500 whitespace-nowrap flex-shrink-0">
          {{ timestamp }}
        </span>
      </div>

      <!-- Body: Message Content -->
      <div
        class="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-snug break-words"
      >
        {{ lastNonActivityMessageContent }}
      </div>

      <!-- Footer: Meta Info -->
      <div
        class="flex items-center justify-between mt-1 pt-2 border-t border-slate-100 dark:border-slate-800"
      >
        <div class="flex items-center gap-2">
          <CardPriorityIcon v-if="priority" :priority="priority" />
          <div
            v-if="inboxIcon"
            class="flex items-center gap-1 text-slate-500"
            :title="inboxName"
          >
            <Icon :icon="inboxIcon" class="size-3.5" />
            <span class="text-xs truncate max-w-[100px]">{{ inboxName }}</span>
          </div>
        </div>
        <span class="text-xs text-slate-400 font-mono">
          {{ `#${conversationId}` }}
        </span>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div
      v-if="isProcessing"
      class="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-slate-900/50 z-10 rounded"
    >
      <svg
        class="animate-spin h-5 w-5 text-woot-500"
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
  </div>
</template>

<style scoped>
.kanban-card-wrapper {
  /* Ensure it takes full width of the column item container */
  width: 100%;
}
</style>
