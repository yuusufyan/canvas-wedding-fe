import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  PAGE_HEIGHT,
  PAGE_WIDTH,
  type InvitationDocument,
  type InvitationElement,
  type InvitationPage,
  type TextFont,
} from '@/types/invitation-document'

const MAX_HISTORY = 50
const DEFAULT_PAGE_BACKGROUND = '#faf6f0'

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export type TextPreset = 'heading' | 'subheading' | 'body'
export type AlignAction = 'left' | 'center-x' | 'right' | 'top' | 'center-y' | 'bottom'

export const useEditorStore = defineStore('editor', () => {
  const document = ref<InvitationDocument>({ schema_version: 1, pages: [] })
  const activePageId = ref<string | null>(null)
  const selectedId = ref<string | null>(null)
  const isDirty = ref(false)
  const past = ref<InvitationDocument[]>([])
  const future = ref<InvitationDocument[]>([])

  const activePage = computed<InvitationPage | null>(
    () => document.value.pages.find((p) => p.id === activePageId.value) ?? null,
  )

  const activePageIndex = computed(() =>
    document.value.pages.findIndex((p) => p.id === activePageId.value),
  )

  const selectedElement = computed<InvitationElement | null>(
    () => activePage.value?.elements.find((el) => el.id === selectedId.value) ?? null,
  )

  const canUndo = computed(() => past.value.length > 0)
  const canRedo = computed(() => future.value.length > 0)

  function pushHistory(): void {
    past.value.push(cloneJson(document.value))
    if (past.value.length > MAX_HISTORY) {
      past.value.shift()
    }
    future.value = []
    isDirty.value = true
  }

  function loadDocument(doc: InvitationDocument): void {
    document.value = cloneJson(doc)
    activePageId.value = document.value.pages[0]?.id ?? null
    selectedId.value = null
    past.value = []
    future.value = []
    isDirty.value = false
  }

  function markSaved(): void {
    isDirty.value = false
  }

  function selectPage(pageId: string): void {
    activePageId.value = pageId
    selectedId.value = null
  }

  function addPage(): void {
    pushHistory()
    const nextNumber = document.value.pages.length + 1
    const page: InvitationPage = {
      id: makeId('page'),
      title: `Halaman ${nextNumber}`,
      // Warna dasar mengikuti halaman pertama agar halaman baru senada dengan template.
      background: document.value.pages[0]?.background ?? DEFAULT_PAGE_BACKGROUND,
      elements: [],
    }
    document.value.pages.push(page)
    activePageId.value = page.id
    selectedId.value = null
  }

  function duplicateActivePage(): void {
    const page = activePage.value
    if (!page) return
    pushHistory()
    const copy: InvitationPage = {
      ...cloneJson(page),
      id: makeId('page'),
      title: `${page.title} (Salinan)`,
      elements: page.elements.map((el) => ({
        ...cloneJson(el),
        id: makeId(el.type.slice(0, 3)),
      })),
    }
    const idx = activePageIndex.value
    document.value.pages.splice(idx + 1, 0, copy)
    activePageId.value = copy.id
    selectedId.value = null
  }

  function moveActivePage(direction: 'prev' | 'next'): void {
    const idx = activePageIndex.value
    if (idx === -1) return
    const target = direction === 'prev' ? idx - 1 : idx + 1
    if (target < 0 || target >= document.value.pages.length) return
    pushHistory()
    const item = document.value.pages[idx]!
    document.value.pages.splice(idx, 1)
    document.value.pages.splice(target, 0, item)
  }

  function removePage(pageId: string): void {
    if (document.value.pages.length <= 1) return
    pushHistory()
    document.value.pages = document.value.pages.filter((p) => p.id !== pageId)
    if (activePageId.value === pageId) {
      activePageId.value = document.value.pages[0]?.id ?? null
      selectedId.value = null
    }
  }

  function updatePage(patch: Partial<Pick<InvitationPage, 'title' | 'background'>>): void {
    const page = activePage.value
    if (!page) return
    pushHistory()
    if (patch.title !== undefined) page.title = patch.title
    if (patch.background !== undefined) page.background = patch.background
  }

  function applyBackgroundToAll(background: string): void {
    pushHistory()
    for (const page of document.value.pages) {
      page.background = background
    }
  }

  function selectElement(id: string | null): void {
    selectedId.value = id
  }

  function addElement(item: InvitationElement): void {
    const page = activePage.value
    if (!page) return
    pushHistory()
    page.elements.push(item)
    selectedId.value = item.id
  }

  function addText(
    preset: TextPreset = 'subheading',
    overrides?: { text?: string; font?: TextFont; size?: number; color?: string },
  ): void {
    const presets: Record<
      TextPreset,
      { text: string; font: TextFont; size: number; height: number }
    > = {
      heading: { text: 'Judul Undangan', font: 'script', size: 36, height: 52 },
      subheading: { text: 'Subjudul Acara', font: 'serif', size: 22, height: 36 },
      body: { text: 'Tulis detail acara di sini', font: 'sans', size: 14, height: 28 },
    }
    const base = presets[preset]
    const isDarkBg = (activePage.value?.background ?? '').toLowerCase() === '#2f3a30'
    addElement({
      id: makeId('txt'),
      type: 'text',
      text: overrides?.text ?? base.text,
      font: overrides?.font ?? base.font,
      size: overrides?.size ?? base.size,
      color: overrides?.color ?? (isDarkBg ? '#f5efe6' : '#2b2422'),
      align: 'center',
      x: 50,
      y: 260,
      width: 260,
      height: base.height,
    })
  }

  function addRect(shape: 'rect' | 'arch' | 'line' = 'rect'): void {
    const isLine = shape === 'line'
    addElement({
      id: makeId('shp'),
      type: 'shape',
      shape,
      fill: shape === 'arch' ? '#f5efe6' : '#d9c5b2',
      radius: shape === 'rect' ? 8 : 0,
      x: isLine ? 60 : 90,
      y: isLine ? 310 : 240,
      width: isLine ? 240 : 180,
      height: isLine ? 2 : shape === 'arch' ? 220 : 120,
    })
  }

  function addButton(): void {
    addElement({
      id: makeId('btn'),
      type: 'button',
      label: 'Lihat Lokasi',
      fill: '#2f3a30',
      color: '#ffffff',
      radius: 999,
      x: 90,
      y: 520,
      width: 180,
      height: 40,
    })
  }

  function addCountdown(): void {
    addElement({
      id: makeId('cnt'),
      type: 'countdown',
      target: '2026-12-12T08:00:00+07:00',
      color: '#f5efe6',
      x: 40,
      y: 160,
      width: 280,
      height: 64,
    })
  }

  function updateElement(id: string, patch: Partial<InvitationElement>): void {
    const page = activePage.value
    if (!page) return
    const index = page.elements.findIndex((el) => el.id === id)
    if (index === -1) return
    pushHistory()
    page.elements[index] = { ...page.elements[index], ...patch } as InvitationElement
  }

  function alignSelected(action: AlignAction): void {
    const el = selectedElement.value
    if (!el) return
    const patch: Partial<InvitationElement> = {}
    if (action === 'left') patch.x = 16
    else if (action === 'center-x') patch.x = Math.round((PAGE_WIDTH - el.width) / 2)
    else if (action === 'right') patch.x = Math.round(PAGE_WIDTH - el.width - 16)
    else if (action === 'top') patch.y = 16
    else if (action === 'center-y') patch.y = Math.round((PAGE_HEIGHT - el.height) / 2)
    else if (action === 'bottom') patch.y = Math.round(PAGE_HEIGHT - el.height - 16)
    updateElement(el.id, patch)
  }

  function removeSelected(): void {
    const page = activePage.value
    if (!page || !selectedId.value) return
    pushHistory()
    page.elements = page.elements.filter((el) => el.id !== selectedId.value)
    selectedId.value = null
  }

  function duplicateSelected(): void {
    const page = activePage.value
    const current = selectedElement.value
    if (!page || !current) return
    pushHistory()
    const copy: InvitationElement = {
      ...cloneJson(current),
      id: makeId(current.type.slice(0, 3)),
      x: Math.round(current.x + 12),
      y: Math.round(current.y + 12),
    }
    page.elements.push(copy)
    selectedId.value = copy.id
  }

  function moveLayer(direction: 'up' | 'down'): void {
    const page = activePage.value
    if (!page || !selectedId.value) return
    const index = page.elements.findIndex((el) => el.id === selectedId.value)
    if (index === -1) return
    const target = direction === 'up' ? index + 1 : index - 1
    if (target < 0 || target >= page.elements.length) return
    pushHistory()
    const item = page.elements[index]!
    page.elements.splice(index, 1)
    page.elements.splice(target, 0, item)
  }

  function undo(): void {
    const prev = past.value.pop()
    if (!prev) return
    future.value.push(cloneJson(document.value))
    document.value = prev
    if (!document.value.pages.some((p) => p.id === activePageId.value)) {
      activePageId.value = document.value.pages[0]?.id ?? null
    }
    selectedId.value = null
    isDirty.value = true
  }

  function redo(): void {
    const next = future.value.pop()
    if (!next) return
    past.value.push(cloneJson(document.value))
    document.value = next
    if (!document.value.pages.some((p) => p.id === activePageId.value)) {
      activePageId.value = document.value.pages[0]?.id ?? null
    }
    selectedId.value = null
    isDirty.value = true
  }

  return {
    document,
    activePageId,
    activePageIndex,
    selectedId,
    isDirty,
    activePage,
    selectedElement,
    canUndo,
    canRedo,
    loadDocument,
    markSaved,
    selectPage,
    addPage,
    duplicateActivePage,
    moveActivePage,
    removePage,
    updatePage,
    applyBackgroundToAll,
    selectElement,
    addText,
    addRect,
    addButton,
    addCountdown,
    updateElement,
    alignSelected,
    removeSelected,
    duplicateSelected,
    moveLayer,
    undo,
    redo,
  }
})
