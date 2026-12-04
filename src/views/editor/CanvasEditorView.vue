<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { onBeforeRouteLeave, RouterLink, useRoute } from 'vue-router'
import { getTemplate, updateTemplate } from '@/api/templates'
import EmptyState from '@/components/EmptyState.vue'
import ErrorState from '@/components/ErrorState.vue'
import NkIcon from '@/components/NkIcon.vue'
import { useAsyncState } from '@/composables/useAsyncState'
import { useDocumentTitle } from '@/composables/useDocumentTitle'
import { useToast } from '@/composables/useToast'
import { useEditorStore } from '@/stores/editor'
import type { AdminTemplateDetail } from '@/types/admin'
import type { TextFont } from '@/types/invitation-document'
import { describeError } from '@/utils/api-error'
import EditorInspector from './EditorInspector.vue'
import EditorPageStrip from './EditorPageStrip.vue'
import EditorStage from './EditorStage.vue'
import EditorToolbox from './EditorToolbox.vue'

useDocumentTitle('Editor template')

const route = useRoute()
const toast = useToast()
const store = useEditorStore()

const templateId = computed(() => String(route.params.id ?? ''))
const zoom = ref(0.85)
const saving = ref(false)
const selectedText = computed(() =>
  store.selectedElement?.type === 'text' ? store.selectedElement : null,
)

const state = useAsyncState<AdminTemplateDetail>(() => getTemplate(templateId.value))

async function loadTemplate(): Promise<void> {
  await state.load()
  if (state.data.value) {
    store.loadDocument(state.data.value.document)
  }
}

async function saveDocument(): Promise<void> {
  if (saving.value || !state.data.value) return
  saving.value = true
  try {
    await updateTemplate(templateId.value, { document: store.document })
    store.markSaved()
    toast.success('Perubahan template tersimpan.')
  } catch (err) {
    toast.error(describeError(err, 'Gagal menyimpan template.'))
  } finally {
    saving.value = false
  }
}

function updateSelectedText(patch: Record<string, unknown>): void {
  if (!selectedText.value) return
  store.updateElement(selectedText.value.id, patch)
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function onKeyDown(event: KeyboardEvent): void {
  const mod = event.ctrlKey || event.metaKey
  if (mod && event.key.toLowerCase() === 's') {
    event.preventDefault()
    void saveDocument()
    return
  }
  if (isEditableTarget(event.target)) return
  if (mod && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    if (event.shiftKey) store.redo()
    else store.undo()
    return
  }
  if (mod && event.key.toLowerCase() === 'd') {
    event.preventDefault()
    store.duplicateSelected()
    return
  }
  if (event.key === 'Delete' || event.key === 'Backspace') {
    if (store.selectedId) {
      event.preventDefault()
      store.removeSelected()
    }
  }
}

onMounted(() => {
  void loadTemplate()
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
})

watch(templateId, (next, prev) => {
  if (next && next !== prev) {
    void loadTemplate()
  }
})

onBeforeRouteLeave(() => {
  if (!store.isDirty) return true
  return window.confirm('Ada perubahan belum disimpan. Yakin keluar dari editor?')
})
</script>

<template>
  <div class="nk-editor">
    <header class="nk-editor__topbar">
      <div class="nk-editor__topbar-left">
        <RouterLink
          class="nk-editor__icon-btn"
          aria-label="Kembali ke daftar template"
          :to="{ name: 'admin-templates' }"
        >
          <NkIcon name="chevron-left" :size="18" />
        </RouterLink>
        <div>
          <h1 class="nk-editor__title">{{ state.data.value?.name ?? 'Editor template' }}</h1>
          <div class="nk-editor__subtitle">
            {{ store.isDirty ? 'Ada perubahan belum disimpan' : 'Tersimpan · siap disunting' }}
          </div>
        </div>
      </div>

      <div class="nk-editor__topbar-right">
        <button
          type="button"
          class="nk-editor__icon-btn"
          title="Undo (Ctrl+Z)"
          :disabled="!store.canUndo"
          @click="store.undo()"
        >
          ↶
        </button>
        <button
          type="button"
          class="nk-editor__icon-btn"
          title="Redo (Ctrl+Shift+Z)"
          :disabled="!store.canRedo"
          @click="store.redo()"
        >
          ↷
        </button>
        <RouterLink
          v-if="state.data.value?.slug"
          class="nk-appbtn nk-appbtn--ghost nk-appbtn--sm"
          :to="{ name: 'demo', params: { slug: state.data.value.slug } }"
          target="_blank"
        >
          Pratinjau
        </RouterLink>
        <button
          type="button"
          class="nk-appbtn nk-appbtn--primary nk-appbtn--sm"
          :disabled="saving || !state.data.value"
          @click="saveDocument"
        >
          {{ saving ? 'Menyimpan…' : 'Simpan' }}
        </button>
      </div>
    </header>

    <div class="nk-editor__ctxbar" aria-label="Toolbar kontekstual">
      <div class="nk-editor__ctxbar-left">
        <template v-if="selectedText">
          <select
            class="nk-editor__ctx-select"
            aria-label="Jenis font"
            :value="selectedText.font"
            @change="
              updateSelectedText({ font: ($event.target as HTMLSelectElement).value as TextFont })
            "
          >
            <option value="script">Great Vibes</option>
            <option value="serif">Cormorant Garamond</option>
            <option value="sans">Inter</option>
          </select>

          <div class="nk-editor__stepper">
            <button
              type="button"
              @click="updateSelectedText({ size: Math.max(8, selectedText.size - 2) })"
            >
              −
            </button>
            <span>{{ selectedText.size }}</span>
            <button
              type="button"
              @click="updateSelectedText({ size: Math.min(120, selectedText.size + 2) })"
            >
              +
            </button>
          </div>

          <label class="nk-editor__ctx-color" title="Warna teks">
            <span>A</span>
            <input
              type="color"
              :value="selectedText.color"
              @input="updateSelectedText({ color: ($event.target as HTMLInputElement).value })"
            />
          </label>

          <button
            type="button"
            class="nk-editor__ctx-btn"
            :class="{ 'is-active': (selectedText.weight ?? 400) >= 600 }"
            title="Tebal"
            @click="updateSelectedText({ weight: (selectedText.weight ?? 400) >= 600 ? 400 : 700 })"
          >
            <strong>B</strong>
          </button>
          <button
            type="button"
            class="nk-editor__ctx-btn"
            :class="{ 'is-active': selectedText.italic }"
            title="Miring"
            @click="updateSelectedText({ italic: !selectedText.italic })"
          >
            <em>I</em>
          </button>
          <button
            type="button"
            class="nk-editor__ctx-btn"
            :class="{ 'is-active': selectedText.uppercase }"
            title="Huruf besar"
            @click="updateSelectedText({ uppercase: !selectedText.uppercase })"
          >
            Aa
          </button>
          <button
            type="button"
            class="nk-editor__ctx-btn"
            :class="{ 'is-active': selectedText.align === 'left' }"
            title="Rata kiri"
            @click="updateSelectedText({ align: 'left' })"
          >
            Kiri
          </button>
          <button
            type="button"
            class="nk-editor__ctx-btn"
            :class="{ 'is-active': selectedText.align === 'center' }"
            title="Rata tengah"
            @click="updateSelectedText({ align: 'center' })"
          >
            Tengah
          </button>
          <button
            type="button"
            class="nk-editor__ctx-btn"
            :class="{ 'is-active': selectedText.align === 'right' }"
            title="Rata kanan"
            @click="updateSelectedText({ align: 'right' })"
          >
            Kanan
          </button>
        </template>
        <span v-else class="nk-editor__hint">
          Pilih objek di kanvas untuk menyunting gaya, atau tambah objek dari panel kiri.
        </span>
      </div>

      <div v-if="store.selectedId" class="nk-editor__ctxbar-right">
        <button
          type="button"
          class="nk-editor__icon-btn"
          title="Duplikat (Ctrl+D)"
          @click="store.duplicateSelected()"
        >
          <NkIcon name="copy" :size="16" />
        </button>
        <button
          type="button"
          class="nk-editor__icon-btn nk-editor__icon-btn--danger"
          title="Hapus (Delete)"
          @click="store.removeSelected()"
        >
          <NkIcon name="trash-2" :size="16" />
        </button>
      </div>
    </div>

    <main v-if="state.status.value === 'loading'" class="nk-editor__state">
      Memuat dokumen template…
    </main>

    <main v-else-if="state.status.value === 'not-found'" class="nk-editor__state">
      <EmptyState title="Template tidak ditemukan" message="Template ini mungkin sudah dihapus." />
    </main>

    <main v-else-if="state.status.value === 'error'" class="nk-editor__state">
      <ErrorState title="Dokumen template belum bisa dimuat" @retry="loadTemplate" />
    </main>

    <div v-else class="nk-editor__body">
      <EditorToolbox />
      <div class="nk-editor__center">
        <EditorStage :zoom="zoom" />
        <EditorPageStrip v-model:zoom="zoom" />
      </div>
      <EditorInspector />
    </div>
  </div>
</template>
