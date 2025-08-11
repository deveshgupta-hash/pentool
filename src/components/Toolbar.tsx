import { useEditorStore } from '../state/useEditorStore'

export default function Toolbar() {
  const api = useEditorStore((s) => s.api)
  return (
    <div className="h-12 border-b border-neutral-200 px-3 flex items-center gap-2">
      <button className="px-3 py-1.5 rounded bg-neutral-900 text-white text-sm">Pen</button>
      <button className="px-3 py-1.5 rounded border text-sm" onClick={() => api?.copyToLayer()}>Copy to Layer</button>
      <button className="px-3 py-1.5 rounded border text-sm" onClick={() => api?.cutToLayer()}>Cut to Layer</button>
      <div className="ml-auto text-sm text-neutral-500">Bounding box: 512 × 512</div>
    </div>
  )
}

