<template>
  <div class="expandable-text">
    <div
      ref="contentRef"
      class="expandable-text__content"
      :class="{ 'expandable-text__content--clamped': !expanded }"
      :style="{ '--expandable-text-lines': lines }"
    >
      {{ text }}
    </div>
    <v-btn
      v-if="expanded || isOverflowing"
      class="expandable-text__toggle"
      variant="text"
      size="x-small"
      color="primary"
      density="compact"
      :aria-expanded="expanded"
      @click.stop="expanded = !expanded"
    >
      {{ expanded ? $t('common.showLess') : $t('common.showMore') }}
    </v-btn>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  text: { type: String, default: '' },
  lines: { type: Number, default: 2 },
})

const contentRef = ref(null)
const expanded = ref(false)
const isOverflowing = ref(false)
let resizeObserver = null

// Only offer the toggle when the clamp actually hides part of the text.
function measure() {
  const el = contentRef.value
  if (!el || expanded.value) return
  isOverflowing.value = el.scrollHeight > el.clientHeight + 1
}

onMounted(() => {
  measure()
  // Table columns resize with the dialog, so measure again when the cell does.
  if (typeof ResizeObserver !== 'undefined' && contentRef.value) {
    resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(contentRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})

watch(
  () => props.text,
  async () => {
    expanded.value = false
    await nextTick()
    measure()
  },
)
</script>

<style scoped>
.expandable-text__content {
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.expandable-text__content--clamped {
  display: -webkit-box;
  -webkit-line-clamp: var(--expandable-text-lines);
  line-clamp: var(--expandable-text-lines);
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.expandable-text__toggle {
  margin-left: -6px;
  text-transform: none;
  letter-spacing: normal;
}
</style>
