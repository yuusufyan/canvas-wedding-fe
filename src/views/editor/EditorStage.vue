<script setup lang="ts">
import type Konva from 'konva'
import { computed, nextTick, ref, watch } from 'vue'
import NkIcon from '@/components/NkIcon.vue'
import { useEditorStore } from '@/stores/editor'
import {
  PAGE_HEIGHT,
  PAGE_WIDTH,
  type InvitationElement,
  type TextFont,
} from '@/types/invitation-document'

const props = defineProps<{
  zoom: number
}>()

const SNAP_THRESHOLD = 6

const store = useEditorStore()
const stageRef = ref<{ getStage: () => Konva.Stage } | null>(null)
const transformerRef = ref<{ getNode: () => Konva.Transformer } | null>(null)
const showVerticalGuide = ref(false)
const showHorizontalGuide = ref(false)

const FONT_FAMILIES: Record<TextFont, string> = {
  script: 'Great Vibes, cursive',
  serif: 'Cormorant Garamond, Georgia, serif',
  sans: 'Inter, system-ui, sans-serif',
}

const stageConfig = computed(() => ({
  width: Math.round(PAGE_WIDTH * props.zoom),
  height: Math.round(PAGE_HEIGHT * props.zoom),
  scaleX: props.zoom,
  scaleY: props.zoom,
}))

const backgroundColor = computed(() => store.activePage?.background || '#ffffff')
const elements = computed(() => store.activePage?.elements ?? [])
const selected = computed(() => store.selectedElement)

const floatingBarStyle = computed(() => {
  if (!selected.value) return null
  const top = Math.max(8, Math.round(selected.value.y * props.zoom) - 44)
  const left = Math.round((selected.value.x + selected.value.width / 2) * props.zoom)
  return { top: `${top}px`, left: `${left}px` }
})

const sizeBadgeStyle = computed(() => {
  if (!selected.value) return null
  const top = Math.round((selected.value.y + selected.value.height) * props.zoom) + 8
  const left = Math.round((selected.value.x + selected.value.width) * props.zoom)
  return { top: `${top}px`, left: `${left}px` }
})

function syncTransformer(): void {
  const transformer = transformerRef.value?.getNode()
  const stage = stageRef.value?.getStage()
  if (!transformer || !stage) return
  if (!store.selectedId) {
    transformer.nodes([])
    transformer.getLayer()?.batchDraw()
    return
  }
  const node = stage.findOne(`#${store.selectedId}`)
  transformer.nodes(node ? [node] : [])
  transformer.getLayer()?.batchDraw()
}

watch(
  () => [store.selectedId, store.activePageId, elements.value.length] as const,
  async () => {
    await nextTick()
    syncTransformer()
  },
  { immediate: true },
)

function onStageMouseDown(event: Konva.KonvaEventObject<MouseEvent | TouchEvent>): void {
  const target = event.target
  if (target === target.getStage() || target.name() === 'page-bg') {
    store.selectElement(null)
  }
}

function onSelect(id: string): void {
  store.selectElement(id)
}

function onDragMove(el: InvitationElement, event: Konva.KonvaEventObject<DragEvent>): void {
  const node = event.target
  const centerX = node.x() + el.width / 2
  const centerY = node.y() + el.height / 2

  if (Math.abs(centerX - PAGE_WIDTH / 2) <= SNAP_THRESHOLD) {
    node.x(Math.round((PAGE_WIDTH - el.width) / 2))
    showVerticalGuide.value = true
  } else {
    showVerticalGuide.value = false
  }

  if (Math.abs(centerY - PAGE_HEIGHT / 2) <= SNAP_THRESHOLD) {
    node.y(Math.round((PAGE_HEIGHT - el.height) / 2))
    showHorizontalGuide.value = true
  } else {
    showHorizontalGuide.value = false
  }
}

function onDragEnd(id: string, event: Konva.KonvaEventObject<DragEvent>): void {
  showVerticalGuide.value = false
  showHorizontalGuide.value = false
  const node = event.target
  store.updateElement(id, {
    x: Math.round(node.x()),
    y: Math.round(node.y()),
  })
}

function onTransformEnd(el: InvitationElement, event: Konva.KonvaEventObject<Event>): void {
  const node = event.target
  const scaleX = node.scaleX()
  const scaleY = node.scaleY()
  node.scaleX(1)
  node.scaleY(1)
  store.updateElement(el.id, {
    x: Math.round(node.x()),
    y: Math.round(node.y()),
    width: Math.max(16, Math.round(el.width * scaleX)),
    height: Math.max(12, Math.round(el.height * scaleY)),
    rotation: Math.round(node.rotation()),
  })
}

function cornerRadiusOf(el: InvitationElement): number | number[] {
  if (el.type === 'shape') {
    if (el.shape === 'arch') {
      const r = Math.round(el.width / 2)
      return [r, r, 0, 0]
    }
    return el.radius ?? 0
  }
  if (el.type === 'button') {
    return el.radius ?? 8
  }
  return 0
}
</script>

<template>
  <div class="nk-editor__stage-wrap">
    <div
      v-if="store.activePage"
      class="nk-editor__page-bar"
      :style="{ width: `${stageConfig.width}px` }"
    >
      <span class="nk-editor__page-bar-title">
        Halaman {{ store.activePageIndex + 1 }} · {{ store.activePage.title || 'Tanpa judul' }}
      </span>
      <div class="nk-editor__page-bar-actions">
        <button
          type="button"
          class="nk-editor__icon-btn"
          title="Geser halaman ke kiri"
          :disabled="store.activePageIndex <= 0"
          @click="store.moveActivePage('prev')"
        >
          ↑
        </button>
        <button
          type="button"
          class="nk-editor__icon-btn"
          title="Geser halaman ke kanan"
          :disabled="store.activePageIndex >= store.document.pages.length - 1"
          @click="store.moveActivePage('next')"
        >
          ↓
        </button>
        <button
          type="button"
          class="nk-editor__icon-btn"
          title="Duplikat halaman"
          @click="store.duplicateActivePage()"
        >
          <NkIcon name="copy" :size="14" />
        </button>
        <button
          type="button"
          class="nk-editor__icon-btn"
          title="Hapus halaman"
          :disabled="store.document.pages.length <= 1"
          @click="store.removePage(store.activePage.id)"
        >
          <NkIcon name="trash-2" :size="14" />
        </button>
        <button
          type="button"
          class="nk-editor__icon-btn"
          title="Tambah halaman"
          @click="store.addPage()"
        >
          <NkIcon name="plus" :size="14" />
        </button>
      </div>
    </div>

    <div class="nk-editor__stage-frame">
      <div
        v-if="selected && floatingBarStyle"
        class="nk-editor__float-bar"
        :style="floatingBarStyle"
      >
        <button
          type="button"
          class="nk-editor__icon-btn"
          title="Duplikat elemen (Ctrl+D)"
          @click="store.duplicateSelected()"
        >
          <NkIcon name="copy" :size="15" />
        </button>
        <button
          type="button"
          class="nk-editor__icon-btn nk-editor__icon-btn--danger"
          title="Hapus elemen (Delete)"
          @click="store.removeSelected()"
        >
          <NkIcon name="trash-2" :size="15" />
        </button>
      </div>

      <div v-if="selected && sizeBadgeStyle" class="nk-editor__size-badge" :style="sizeBadgeStyle">
        {{ selected.width }} × {{ selected.height }}
      </div>

      <v-stage
        ref="stageRef"
        :config="stageConfig"
        @mousedown="onStageMouseDown"
        @touchstart="onStageMouseDown"
      >
        <v-layer>
          <v-rect
            :config="{
              name: 'page-bg',
              x: 0,
              y: 0,
              width: PAGE_WIDTH,
              height: PAGE_HEIGHT,
              fill: backgroundColor,
            }"
          />

          <template v-for="el in elements" :key="el.id">
            <v-text
              v-if="el.type === 'text'"
              :config="{
                id: el.id,
                x: el.x,
                y: el.y,
                width: el.width,
                height: el.height,
                rotation: el.rotation ?? 0,
                text: el.uppercase ? el.text.toUpperCase() : el.text,
                fontSize: el.size,
                fontFamily: FONT_FAMILIES[el.font],
                fontStyle: `${el.italic ? 'italic ' : ''}${(el.weight ?? 400) >= 600 ? 'bold' : 'normal'}`,
                fill: el.color,
                align: el.align,
                lineHeight: el.line_height ?? 1.25,
                letterSpacing: el.letter_spacing ?? 0,
                draggable: true,
              }"
              @click="onSelect(el.id)"
              @tap="onSelect(el.id)"
              @dragmove="onDragMove(el, $event)"
              @dragend="onDragEnd(el.id, $event)"
              @transformend="onTransformEnd(el, $event)"
            />

            <v-rect
              v-else-if="el.type === 'shape'"
              :config="{
                id: el.id,
                x: el.x,
                y: el.y,
                width: el.width,
                height: el.height,
                rotation: el.rotation ?? 0,
                fill: el.fill,
                stroke: el.border,
                strokeWidth: el.border ? 1 : 0,
                cornerRadius: cornerRadiusOf(el),
                draggable: true,
              }"
              @click="onSelect(el.id)"
              @tap="onSelect(el.id)"
              @dragmove="onDragMove(el, $event)"
              @dragend="onDragEnd(el.id, $event)"
              @transformend="onTransformEnd(el, $event)"
            />

            <v-group
              v-else-if="el.type === 'button'"
              :config="{
                id: el.id,
                x: el.x,
                y: el.y,
                width: el.width,
                height: el.height,
                rotation: el.rotation ?? 0,
                draggable: true,
              }"
              @click="onSelect(el.id)"
              @tap="onSelect(el.id)"
              @dragmove="onDragMove(el, $event)"
              @dragend="onDragEnd(el.id, $event)"
              @transformend="onTransformEnd(el, $event)"
            >
              <v-rect
                :config="{
                  x: 0,
                  y: 0,
                  width: el.width,
                  height: el.height,
                  fill: el.fill,
                  cornerRadius: cornerRadiusOf(el),
                }"
              />
              <v-text
                :config="{
                  x: 0,
                  y: 0,
                  width: el.width,
                  height: el.height,
                  text: el.label,
                  fontSize: 13,
                  fontFamily: FONT_FAMILIES.sans,
                  fill: el.color,
                  align: 'center',
                  verticalAlign: 'middle',
                }"
              />
            </v-group>

            <v-text
              v-else-if="el.type === 'countdown'"
              :config="{
                id: el.id,
                x: el.x,
                y: el.y,
                width: el.width,
                height: el.height,
                rotation: el.rotation ?? 0,
                text: '22 Hari · 08 Jam · 41 Menit · 17 Detik',
                fontSize: 15,
                fontFamily: FONT_FAMILIES.serif,
                fill: el.color,
                align: 'center',
                verticalAlign: 'middle',
                draggable: true,
              }"
              @click="onSelect(el.id)"
              @tap="onSelect(el.id)"
              @dragmove="onDragMove(el, $event)"
              @dragend="onDragEnd(el.id, $event)"
              @transformend="onTransformEnd(el, $event)"
            />
          </template>

          <v-line
            v-if="showVerticalGuide"
            :config="{
              points: [PAGE_WIDTH / 2, 0, PAGE_WIDTH / 2, PAGE_HEIGHT],
              stroke: '#FF3D8B',
              strokeWidth: 1,
              listening: false,
            }"
          />
          <v-line
            v-if="showHorizontalGuide"
            :config="{
              points: [0, PAGE_HEIGHT / 2, PAGE_WIDTH, PAGE_HEIGHT / 2],
              stroke: '#FF3D8B',
              strokeWidth: 1,
              listening: false,
            }"
          />

          <v-transformer
            ref="transformerRef"
            :config="{
              rotateEnabled: true,
              keepRatio: false,
              borderStroke: '#6D4AFF',
              anchorStroke: '#6D4AFF',
              anchorFill: '#ffffff',
              anchorSize: 8,
            }"
          />
        </v-layer>
      </v-stage>
    </div>
  </div>
</template>
