<template>
  <v-app>
    <v-main style="background: #fff">
      <div id="shot" class="pa-6" style="width: 1100px">
      <h3 class="text-h6 mb-2">{{ title }}</h3>
      <v-data-table
        :headers="headers"
        :items="rows"
        class="elevation-0"
        hide-default-footer
        @click:row="rowClicks++"
      >
        <template #item.taskName="{ item }">
          <div class="font-weight-medium text-grey-900">{{ item.taskName }}</div>
          <div class="text-caption text-grey-600">post-test</div>
        </template>
        <template #item.statusLabel>
          <v-chip size="small" variant="tonal" color="success">
            <v-icon size="14" start>mdi-check-circle</v-icon>
            Completed
          </v-chip>
        </template>
        <template #item.observationPreview="{ item }">
          <div class="d-flex flex-column gap-1">
            <v-chip size="x-small" color="warning" variant="tonal" class="align-self-start">
              Observations added
            </v-chip>
            <span v-if="mode === 'before'" class="table-preview text-grey-900">
              {{ item.observationPreview }}
            </span>
            <ExpandableText v-else class="text-grey-900" :text="item.observationPreview" />
          </div>
        </template>
      </v-data-table>
      <div id="row-clicks" :data-count="rowClicks" />
      </div>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref } from 'vue'
import ExpandableText from '@/shared/components/ExpandableText.vue'

const params = new URLSearchParams(window.location.search)
const mode = params.get('mode') || 'after'
const title = mode === 'before' ? 'Before: develop' : 'After: this branch'
const rowClicks = ref(0)

const headers = [
  { title: '#', key: 'taskNumber', width: 72 },
  { title: 'Task', key: 'taskName' },
  { title: 'Completion', key: 'statusLabel', width: 150 },
  { title: 'Observations', key: 'observationPreview', width: 260 },
  { title: 'Time', key: 'timeLabel', width: 110 },
]

const rows = [
  {
    taskNumber: 1,
    taskName: 'T1 · Find the timetable',
    observationPreview: 'Easy, found it on the first try.',
    timeLabel: '1:12',
  },
  {
    taskNumber: 2,
    taskName: 'T2 · Prepare a class activity',
    observationPreview:
      "Couldn't find the expected class activity template. I opened the menu, then the calendar, and tried the search twice with different words.\nIn the end I created the activity from scratch, which took much longer than it should.",
    timeLabel: '15:43',
  },
]
</script>

<style>
.table-preview {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.gap-1 { gap: 4px; }
</style>
