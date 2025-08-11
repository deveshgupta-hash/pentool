import { create } from 'zustand'

export type LayerItem = {
  id: string
  paperId: number
  name: string
  visible: boolean
}

export type EditorState = {
  layers: LayerItem[]
  selectedLayerId: string | null
  api?: EditorAPI
  addLayer: (layer: LayerItem) => void
  removeLayer: (layerId: string) => void
  toggleVisibility: (layerId: string) => void
  renameLayer: (layerId: string, name: string) => void
  selectLayer: (layerId: string | null) => void
  registerAPI: (api: EditorAPI) => void
}

export type EditorAPI = {
  copyToLayer: () => void
  cutToLayer: () => void
  loadImageFromFile: (file: File) => void
}

export const useEditorStore = create<EditorState>((set) => ({
  layers: [],
  selectedLayerId: null,
  addLayer: (layer) => set((s) => ({ layers: [layer, ...s.layers] })),
  removeLayer: (layerId) => set((s) => ({ layers: s.layers.filter(l => l.id !== layerId) })),
  toggleVisibility: (layerId) => set((s) => ({
    layers: s.layers.map(l => l.id === layerId ? { ...l, visible: !l.visible } : l)
  })),
  renameLayer: (layerId, name) => set((s) => ({
    layers: s.layers.map(l => l.id === layerId ? { ...l, name } : l)
  })),
  selectLayer: (layerId) => set(() => ({ selectedLayerId: layerId })),
  registerAPI: (api) => set(() => ({ api })),
}))

