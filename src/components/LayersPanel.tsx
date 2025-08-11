import { useEditorStore } from '../state/useEditorStore'
import { clsx } from 'clsx'
import paper from 'paper'

export default function LayersPanel() {
  const { layers, selectedLayerId, selectLayer, toggleVisibility, removeLayer } = useEditorStore()
  return (
    <div className="flex flex-col gap-2">
      {layers.length === 0 && (
        <div className="text-sm text-neutral-500">No layers yet</div>
      )}
      <ul className="space-y-1">
        {layers.map((l) => (
          <li key={l.id} className={clsx('flex items-center gap-2 p-1 rounded border', selectedLayerId === l.id && 'border-blue-500')}
              onClick={() => {
                selectLayer(l.id)
                const layer = paper.project.layers.find((ly) => (ly as any)._id === l.paperId || ly.index === l.paperId)
                if (layer) (layer as paper.Layer).activate()
              }}>
            <button className="text-xs px-2 py-1 border rounded" onClick={(e) => {
              e.stopPropagation()
              const layer = paper.project.layers.find((ly) => (ly as any)._id === l.paperId || ly.index === l.paperId)
              if (layer) layer.visible = !l.visible
              toggleVisibility(l.id)
            }}>
              {l.visible ? 'Hide' : 'Show'}
            </button>
            <div className="flex-1 text-sm truncate">{l.name}</div>
            <button className="text-xs px-2 py-1 border rounded" onClick={(e) => {
              e.stopPropagation()
              const layer = paper.project.layers.find((ly) => (ly as any)._id === l.paperId || ly.index === l.paperId)
              if (layer) layer.remove()
              removeLayer(l.id)
            }}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

