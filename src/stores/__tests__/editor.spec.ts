import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { useEditorStore } from '../editor'
import type { InvitationDocument } from '@/types/invitation-document'

function sampleDoc(): InvitationDocument {
  return {
    schema_version: 1,
    pages: [
      {
        id: 'p1',
        title: 'Sampul',
        background: '#faf6f0',
        elements: [],
      },
    ],
  }
}

describe('useEditorStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('memuat dokumen sebagai salinan terpisah dan memilih halaman pertama', () => {
    const store = useEditorStore()
    const original = sampleDoc()
    store.loadDocument(original)

    expect(store.activePageId).toBe('p1')
    expect(store.isDirty).toBe(false)

    store.addText()
    expect(original.pages[0]?.elements).toHaveLength(0)
    expect(store.activePage?.elements).toHaveLength(1)
    expect(store.isDirty).toBe(true)
  })

  it('menambah, memperbarui, menduplikasi, mengubah layer, dan menghapus elemen', () => {
    const store = useEditorStore()
    store.loadDocument(sampleDoc())

    store.addText()
    const firstId = store.selectedId!
    store.updateElement(firstId, { x: 100, y: 120 })
    expect(store.selectedElement).toMatchObject({ id: firstId, x: 100, y: 120 })

    store.addRect()
    const secondId = store.selectedId!
    expect(store.activePage?.elements.map((e) => e.id)).toEqual([firstId, secondId])

    store.moveLayer('down')
    expect(store.activePage?.elements.map((e) => e.id)).toEqual([secondId, firstId])

    store.duplicateSelected()
    expect(store.activePage?.elements).toHaveLength(3)

    store.removeSelected()
    expect(store.activePage?.elements).toHaveLength(2)
    expect(store.selectedId).toBeNull()
  })

  it('mendukung undo dan redo, serta tambah/hapus halaman (minimal 1 halaman tersisa)', () => {
    const store = useEditorStore()
    store.loadDocument(sampleDoc())

    store.addPage()
    expect(store.document.pages).toHaveLength(2)
    const secondPageId = store.activePageId!

    store.undo()
    expect(store.document.pages).toHaveLength(1)
    expect(store.canRedo).toBe(true)

    store.redo()
    expect(store.document.pages).toHaveLength(2)

    store.removePage(secondPageId)
    expect(store.document.pages).toHaveLength(1)

    // Halaman terakhir tidak boleh dihapus
    store.removePage('p1')
    expect(store.document.pages).toHaveLength(1)
  })

  it('halaman baru memakai warna latar halaman pertama', () => {
    const store = useEditorStore()
    const doc = sampleDoc()
    doc.pages[0]!.background = '#08111E'
    store.loadDocument(doc)

    store.addPage()
    expect(store.activePage?.background).toBe('#08111E')
  })
})
