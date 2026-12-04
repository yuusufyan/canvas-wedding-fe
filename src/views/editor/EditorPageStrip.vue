<script setup lang="ts">
import { useEditorStore } from '@/stores/editor'

defineProps<{
  zoom: number
}>()

const emit = defineEmits<{
  'update:zoom': [value: number]
}>()

const store = useEditorStore()

function onZoomSlider(event: Event): void {
  const value = Number((event.target as HTMLInputElement).value)
  if (Number.isFinite(value)) emit('update:zoom', value)
}
</script>

<template>
  <footer class="nk-editor__bottom" aria-label="Daftar halaman dan skala">
    <div class="nk-editor__thumbs">
      <button
        v-for="(page, index) in store.document.pages"
        :key="page.id"
        type="button"
        class="nk-editor__thumb"
        :class="{ 'is-active': page.id === store.activePageId }"
        @click="store.selectPage(page.id)"
      >
        <span
          class="nk-editor__thumb-preview"
          :style="{ background: page.background || '#faf6f0' }"
        >
          <span class="nk-editor__thumb-mini-title">{{ page.title || `Hal ${index + 1}` }}</span>
        </span>
        <span class="nk-editor__thumb-label">
          {{ index + 1 }} · {{ page.title || 'Halaman' }}
        </span>
      </button>

      <button
        type="button"
        class="nk-editor__thumb nk-editor__thumb--add"
        title="Tambah halaman"
        @click="store.addPage()"
      >
        <span class="nk-editor__thumb-add-box">+</span>
        <span class="nk-editor__thumb-label">Tambah</span>
      </button>
    </div>

    <div class="nk-editor__statusbar">
      <span class="nk-editor__status-note">
        {{ store.document.pages.length }} halaman ·
        {{ store.activePage?.elements.length ?? 0 }} objek
      </span>
      <div class="nk-editor__zoom">
        <button
          type="button"
          class="nk-editor__icon-btn"
          aria-label="Perkecil"
          @click="emit('update:zoom', Math.max(0.5, Math.round((zoom - 0.1) * 10) / 10))"
        >
          −
        </button>
        <input
          type="range"
          min="0.5"
          max="1.5"
          step="0.05"
          :value="zoom"
          aria-label="Skala kanvas"
          @input="onZoomSlider"
        />
        <button
          type="button"
          class="nk-editor__icon-btn"
          aria-label="Perbesar"
          @click="emit('update:zoom', Math.min(1.5, Math.round((zoom + 0.1) * 10) / 10))"
        >
          +
        </button>
        <span class="nk-editor__zoom-val">{{ Math.round(zoom * 100) }}%</span>
      </div>
    </div>
  </footer>
</template>
