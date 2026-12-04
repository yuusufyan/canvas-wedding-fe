<script setup lang="ts">
import { computed, ref } from 'vue'
import { useEditorStore } from '@/stores/editor'
import type { InvitationElement } from '@/types/invitation-document'

type RightTab = 'layer' | 'posisi' | 'halaman'

const activeTab = ref<RightTab>('layer')
const store = useEditorStore()
const selected = computed(() => store.selectedElement)
const page = computed(() => store.activePage)

const layersTopFirst = computed(() => [...(page.value?.elements ?? [])].reverse())

function labelOf(el: InvitationElement): string {
  if (el.type === 'text') return el.text.slice(0, 26) || 'Teks'
  if (el.type === 'button') return el.label || 'Tombol'
  if (el.type === 'countdown') return 'Countdown'
  return el.shape === 'arch' ? 'Lengkung' : el.shape === 'line' ? 'Garis' : 'Kotak'
}

function onNumber(field: 'x' | 'y' | 'width' | 'height' | 'rotation', event: Event): void {
  if (!selected.value) return
  const raw = Number((event.target as HTMLInputElement).value)
  if (!Number.isFinite(raw)) return
  store.updateElement(selected.value.id, { [field]: Math.round(raw) })
}

function onText(field: 'text' | 'color' | 'label' | 'fill', event: Event): void {
  if (!selected.value) return
  store.updateElement(selected.value.id, { [field]: (event.target as HTMLInputElement).value })
}

function onRadius(event: Event): void {
  if (!selected.value || (selected.value.type !== 'shape' && selected.value.type !== 'button')) {
    return
  }
  const radius = Math.max(0, Number((event.target as HTMLInputElement).value) || 0)
  store.updateElement(selected.value.id, { radius })
}

function onPageTitle(event: Event): void {
  store.updatePage({ title: (event.target as HTMLInputElement).value })
}

function onPageBg(event: Event): void {
  store.updatePage({ background: (event.target as HTMLInputElement).value })
}
</script>

<template>
  <aside class="nk-editor__panel nk-editor__inspector" aria-label="Panel kanan">
    <div class="nk-editor__tabs" role="tablist">
      <button
        type="button"
        role="tab"
        class="nk-editor__tab"
        :class="{ 'is-active': activeTab === 'layer' }"
        @click="activeTab = 'layer'"
      >
        Layer
      </button>
      <button
        type="button"
        role="tab"
        class="nk-editor__tab"
        :class="{ 'is-active': activeTab === 'posisi' }"
        @click="activeTab = 'posisi'"
      >
        Posisi
      </button>
      <button
        type="button"
        role="tab"
        class="nk-editor__tab"
        :class="{ 'is-active': activeTab === 'halaman' }"
        @click="activeTab = 'halaman'"
      >
        Halaman
      </button>
    </div>

    <div class="nk-editor__inspector-body">
      <template v-if="activeTab === 'layer'">
        <h2 class="nk-editor__panel-title">Layer · Halaman {{ store.activePageIndex + 1 }}</h2>
        <div v-if="layersTopFirst.length" class="nk-editor__layer-list">
          <button
            v-for="el in layersTopFirst"
            :key="el.id"
            type="button"
            class="nk-editor__layer-item"
            :class="{ 'is-active': el.id === store.selectedId }"
            @click="store.selectElement(el.id)"
          >
            <span class="nk-editor__layer-tag">{{ el.type.slice(0, 1).toUpperCase() }}</span>
            <span class="nk-editor__layer-name">{{ labelOf(el) }}</span>
          </button>
        </div>
        <p v-else class="nk-editor__hint">Belum ada objek di halaman ini.</p>
      </template>

      <template v-if="(activeTab === 'layer' || activeTab === 'posisi') && selected">
        <h2 class="nk-editor__panel-title">Rata &amp; susun</h2>
        <div class="nk-editor__align-grid">
          <button
            type="button"
            class="nk-editor__mini-btn"
            title="Rata kiri"
            @click="store.alignSelected('left')"
          >
            ⇤
          </button>
          <button
            type="button"
            class="nk-editor__mini-btn"
            title="Tengah horizontal"
            @click="store.alignSelected('center-x')"
          >
            ↔
          </button>
          <button
            type="button"
            class="nk-editor__mini-btn"
            title="Rata kanan"
            @click="store.alignSelected('right')"
          >
            ⇥
          </button>
          <button
            type="button"
            class="nk-editor__mini-btn"
            title="Rata atas"
            @click="store.alignSelected('top')"
          >
            ⤒
          </button>
          <button
            type="button"
            class="nk-editor__mini-btn"
            title="Tengah vertikal"
            @click="store.alignSelected('center-y')"
          >
            ↕
          </button>
          <button
            type="button"
            class="nk-editor__mini-btn"
            title="Rata bawah"
            @click="store.alignSelected('bottom')"
          >
            ⤓
          </button>
        </div>

        <div class="nk-editor__field-grid">
          <button
            type="button"
            class="nk-appbtn nk-appbtn--ghost nk-appbtn--sm"
            @click="store.moveLayer('up')"
          >
            Ke depan
          </button>
          <button
            type="button"
            class="nk-appbtn nk-appbtn--ghost nk-appbtn--sm"
            @click="store.moveLayer('down')"
          >
            Ke belakang
          </button>
        </div>

        <h2 class="nk-editor__panel-title">Ukuran &amp; posisi</h2>
        <div class="nk-editor__field-grid">
          <label class="nk-editor__field">
            <span>L</span>
            <input type="number" :value="selected.width" @change="onNumber('width', $event)" />
          </label>
          <label class="nk-editor__field">
            <span>T</span>
            <input type="number" :value="selected.height" @change="onNumber('height', $event)" />
          </label>
          <label class="nk-editor__field">
            <span>X</span>
            <input type="number" :value="selected.x" @change="onNumber('x', $event)" />
          </label>
          <label class="nk-editor__field">
            <span>Y</span>
            <input type="number" :value="selected.y" @change="onNumber('y', $event)" />
          </label>
          <label class="nk-editor__field">
            <span>∠ Rotasi</span>
            <input
              type="number"
              :value="selected.rotation ?? 0"
              @change="onNumber('rotation', $event)"
            />
          </label>
        </div>

        <template v-if="selected.type === 'text'">
          <label class="nk-editor__field">
            <span>Isi teks</span>
            <textarea rows="3" :value="selected.text" @change="onText('text', $event)" />
          </label>
        </template>

        <template v-else-if="selected.type === 'shape'">
          <div class="nk-editor__field-grid">
            <label class="nk-editor__field">
              <span>Warna isi</span>
              <input type="color" :value="selected.fill" @input="onText('fill', $event)" />
            </label>
            <label class="nk-editor__field">
              <span>Radius</span>
              <input type="number" min="0" :value="selected.radius ?? 0" @change="onRadius" />
            </label>
          </div>
        </template>

        <template v-else-if="selected.type === 'button'">
          <label class="nk-editor__field">
            <span>Label tombol</span>
            <input type="text" :value="selected.label" @change="onText('label', $event)" />
          </label>
          <div class="nk-editor__field-grid">
            <label class="nk-editor__field">
              <span>Latar</span>
              <input type="color" :value="selected.fill" @input="onText('fill', $event)" />
            </label>
            <label class="nk-editor__field">
              <span>Teks</span>
              <input type="color" :value="selected.color" @input="onText('color', $event)" />
            </label>
          </div>
        </template>
      </template>

      <template v-else-if="activeTab === 'posisi'">
        <p class="nk-editor__hint">Pilih salah satu objek di kanvas untuk mengatur posisi.</p>
      </template>

      <template v-else-if="activeTab === 'halaman' && page">
        <h2 class="nk-editor__panel-title">Properti halaman</h2>
        <label class="nk-editor__field">
          <span>Judul halaman</span>
          <input type="text" :value="page.title" @change="onPageTitle" />
        </label>
        <label class="nk-editor__field">
          <span>Warna latar</span>
          <input type="color" :value="page.background" @input="onPageBg" />
        </label>
      </template>
    </div>
  </aside>
</template>
