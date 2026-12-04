<script setup lang="ts">
import { computed, ref } from 'vue'
import NkIcon from '@/components/NkIcon.vue'
import { useEditorStore } from '@/stores/editor'

type RailTab = 'desain' | 'elemen' | 'teks' | 'latar'

const activeTab = ref<RailTab>('teks')
const applyAllBg = ref(false)
const store = useEditorStore()

const THEME_SWATCHES = [
  '#2F3A30',
  '#F5EFE6',
  '#8C6A43',
  '#DEC9A4',
  '#FAF8F5',
  '#2B2422',
  '#7D746D',
  '#C7B299',
]

const currentBg = computed(() => store.activePage?.background ?? '#faf6f0')

function setBg(color: string): void {
  if (applyAllBg.value) {
    store.applyBackgroundToAll(color)
  } else {
    store.updatePage({ background: color })
  }
}

function onColorInput(event: Event): void {
  setBg((event.target as HTMLInputElement).value)
}
</script>

<template>
  <div class="nk-editor__left">
    <nav class="nk-editor__rail" aria-label="Kategori alat">
      <button
        type="button"
        class="nk-editor__rail-btn"
        :class="{ 'is-active': activeTab === 'desain' }"
        @click="activeTab = 'desain'"
      >
        <NkIcon name="layout" :size="18" />
        <span>Desain</span>
      </button>
      <button
        type="button"
        class="nk-editor__rail-btn"
        :class="{ 'is-active': activeTab === 'elemen' }"
        @click="activeTab = 'elemen'"
      >
        <NkIcon name="sparkles" :size="18" />
        <span>Elemen</span>
      </button>
      <button
        type="button"
        class="nk-editor__rail-btn"
        :class="{ 'is-active': activeTab === 'teks' }"
        @click="activeTab = 'teks'"
      >
        <NkIcon name="type" :size="18" />
        <span>Teks</span>
      </button>
      <button
        type="button"
        class="nk-editor__rail-btn"
        :class="{ 'is-active': activeTab === 'latar' }"
        @click="activeTab = 'latar'"
      >
        <NkIcon name="sliders" :size="18" />
        <span>Latar</span>
      </button>
    </nav>

    <aside class="nk-editor__panel nk-editor__toolbox" aria-label="Panel alat">
      <template v-if="activeTab === 'teks'">
        <button
          type="button"
          class="nk-appbtn nk-appbtn--primary nk-editor__full-btn"
          @click="store.addText('subheading')"
        >
          + Tambah kotak teks
        </button>

        <h2 class="nk-editor__panel-title">Gaya default</h2>
        <div class="nk-editor__stack">
          <button
            type="button"
            class="nk-editor__preset-card nk-editor__preset-card--h1"
            @click="store.addText('heading')"
          >
            Tambah judul
          </button>
          <button
            type="button"
            class="nk-editor__preset-card nk-editor__preset-card--h2"
            @click="store.addText('subheading')"
          >
            Tambah subjudul
          </button>
          <button
            type="button"
            class="nk-editor__preset-card nk-editor__preset-card--body"
            @click="store.addText('body')"
          >
            Tambah teks isi
          </button>
        </div>

        <h2 class="nk-editor__panel-title">Kombinasi font undangan</h2>
        <div class="nk-editor__stack">
          <button
            type="button"
            class="nk-editor__combo-card nk-editor__combo-card--dark"
            @click="
              store.addText('heading', {
                text: 'Hilbert & Hilda',
                font: 'script',
                size: 38,
                color: '#dec9a4',
              })
            "
          >
            <span class="nk-editor__combo-script">Hilbert &amp; Hilda</span>
            <small>SABTU, 12 DESEMBER 2026</small>
          </button>
          <button
            type="button"
            class="nk-editor__combo-card nk-editor__combo-card--cream"
            @click="
              store.addText('subheading', {
                text: 'Akad Nikah',
                font: 'serif',
                size: 28,
                color: '#2b2422',
              })
            "
          >
            <span class="nk-editor__combo-serif">Akad Nikah</span>
            <small>Masjid Al-Ikhlas, Bandung</small>
          </button>
          <button
            type="button"
            class="nk-editor__combo-card nk-editor__combo-card--light"
            @click="
              store.addText('subheading', {
                text: 'Save the Date',
                font: 'serif',
                size: 26,
                color: '#2b2422',
              })
            "
          >
            <span class="nk-editor__combo-serif">Save the Date</span>
            <small>Kami mengundang Anda</small>
          </button>
        </div>
      </template>

      <template v-else-if="activeTab === 'elemen'">
        <h2 class="nk-editor__panel-title">Bingkai &amp; lengkung</h2>
        <div class="nk-editor__shape-grid">
          <button type="button" class="nk-editor__shape-btn" @click="store.addRect('arch')">
            <span class="nk-editor__shape-preview nk-editor__shape-preview--arch" />
            <span>Lengkung</span>
          </button>
          <button type="button" class="nk-editor__shape-btn" @click="store.addRect('rect')">
            <span class="nk-editor__shape-preview nk-editor__shape-preview--rect" />
            <span>Kotak</span>
          </button>
          <button type="button" class="nk-editor__shape-btn" @click="store.addRect('line')">
            <span class="nk-editor__shape-preview nk-editor__shape-preview--line" />
            <span>Garis</span>
          </button>
        </div>

        <h2 class="nk-editor__panel-title">Elemen undangan</h2>
        <div class="nk-editor__stack">
          <button type="button" class="nk-editor__preset-card" @click="store.addButton()">
            + Tombol aksi (Lihat Lokasi / RSVP)
          </button>
          <button type="button" class="nk-editor__preset-card" @click="store.addCountdown()">
            + Hitung mundur (Countdown)
          </button>
        </div>
      </template>

      <template v-else-if="activeTab === 'latar'">
        <div class="nk-editor__bg-card">
          <span class="nk-editor__bg-dot" :style="{ background: currentBg }" />
          <div>
            <strong>Latar halaman {{ store.activePageIndex + 1 }}</strong>
            <div class="nk-editor__hint">Warna solid · {{ currentBg.toUpperCase() }}</div>
          </div>
        </div>

        <h2 class="nk-editor__panel-title">Warna tema undangan</h2>
        <div class="nk-editor__swatch-grid">
          <button
            v-for="hex in THEME_SWATCHES"
            :key="hex"
            type="button"
            class="nk-editor__swatch"
            :class="{ 'is-active': currentBg.toLowerCase() === hex.toLowerCase() }"
            :style="{ background: hex }"
            :aria-label="`Pilih warna ${hex}`"
            @click="setBg(hex)"
          />
          <label class="nk-editor__swatch nk-editor__swatch--picker" title="Pilih warna kustom">
            +
            <input type="color" :value="currentBg" @input="onColorInput" />
          </label>
        </div>

        <label class="nk-editor__toggle">
          <span>Terapkan ke semua halaman</span>
          <input v-model="applyAllBg" type="checkbox" />
        </label>
      </template>

      <template v-else>
        <h2 class="nk-editor__panel-title">Halaman template</h2>
        <p class="nk-editor__hint">
          Pilih halaman di strip bawah atau tambah halaman baru untuk menyusun urutan undangan.
        </p>
        <button
          type="button"
          class="nk-appbtn nk-appbtn--primary nk-editor__full-btn"
          @click="store.addPage()"
        >
          + Tambah halaman baru
        </button>
      </template>
    </aside>
  </div>
</template>
