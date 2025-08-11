import { useEffect, useRef } from 'react'
import paper from 'paper'
import { useEditorStore } from '../state/useEditorStore'

export default function CanvasStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const registerAPI = useEditorStore((s) => s.registerAPI)
  const addLayer = useEditorStore((s) => s.addLayer)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    paper.setup(canvas)

    const project = paper.project
    // Reset to a single base layer for deterministic ordering
    while (project.layers.length > 0) {
      project.layers[0].remove()
    }
    const baseLayer = new paper.Layer({ name: 'Base' })
    project.insertLayer(0, baseLayer)
    baseLayer.activate()
    // Ensure a base layer record exists in UI, tracking paper layer id/index
    addLayer({ id: 'base', paperId: baseLayer.index, name: 'Base', visible: true })

    let drawingPath: paper.Path | null = null
    let currentTool: paper.Tool | null = null

    function ensurePenTool() {
      if (currentTool) currentTool.remove()
      const tool = new paper.Tool()
      tool.onMouseDown = (e: paper.ToolEvent) => {
        if (!drawingPath) {
          drawingPath = new paper.Path({
            strokeColor: new paper.Color('black'),
            strokeWidth: 1,
            fullySelected: true,
          })
          drawingPath.add(e.point)
        } else {
          const first = drawingPath.firstSegment
          if (first && e.point.getDistance(first.point) < 8) {
            drawingPath.closed = true
            drawingPath.fullySelected = true
            return
          }
          drawingPath.add(e.point)
        }
      }
      tool.onMouseDrag = (e: paper.ToolEvent) => {
        if (!drawingPath) return
        const seg = drawingPath.lastSegment
        if (!seg) return
        // For a new anchor being placed by click-drag, shape the CURRENT segment
        const drag = e.point.subtract(e.downPoint)
        // Make symmetric handles for smoothness
        seg.handleIn = drag
        seg.handleOut = drag.multiply(-1)
        // Optionally provide outgoing handle for previous segment if empty
        const prev = seg.previous
        if (prev && prev.handleOut.length === 0) {
          prev.handleOut = drag.multiply(-1)
        }
      }
      tool.onKeyDown = (e: paper.KeyEvent) => {
        if (e.key === 'enter' && drawingPath) {
          drawingPath.closed = true
          drawingPath.fullySelected = true
        }
      }
      currentTool = tool
    }

    ensurePenTool()

    // Deterministic image load using Paper's Raster with explicit onLoad
    const raster = new paper.Raster({ source: '/source.png' })
    raster.onLoad = () => {
      baseLayer.addChild(raster)
      raster.position = paper.view.center
      paper.view.update()
    }

    async function loadImageFromFile(file: File) {
      const dataUrl = await fileToDataURL(file)
      // Always put raster into base layer
      const base = paper.project.layers[0]
      ;(base as paper.Layer).activate()
      // Remove previous rasters in base
      base.getItems({ class: paper.Raster as any }).forEach((r) => r.remove())
      const raster = new paper.Raster({ source: dataUrl })
      raster.onLoad = () => {
        raster.position = paper.view.center
        base.addChild(raster)
        paper.view.update()
      }
    }

    function copyToLayer() {
      if (!drawingPath || !drawingPath.closed) return
      const baseRaster = getBaseRaster(paper.project)
      if (!baseRaster) return
      const mask = drawingPath.clone()
      mask.clipMask = true
      const group = new paper.Group([mask, baseRaster.clone()])
      const newRaster = group.rasterize()
      group.remove()
      const layer = new paper.Layer({ name: 'Layer ' + (paper.project.layers.length), visible: true })
      layer.addChild(newRaster)
      addLayer({ id: 'layer-' + layer.index, paperId: layer.index, name: layer.name || 'Layer', visible: true })
    }

    function cutToLayer() {
      // Create separate clipped layer
      copyToLayer()
      if (!drawingPath || !drawingPath.closed) return
      const baseRaster = getBaseRaster(paper.project)
      if (!baseRaster) return
      const erase = drawingPath.clone()
      erase.fillColor = new paper.Color('white')
      erase.strokeColor = null
      erase.blendMode = 'destination-out'
      baseRaster.layer.addChild(erase)
    }

    registerAPI({ copyToLayer, cutToLayer, loadImageFromFile })

    return () => {
      paper.project.remove()
    }
  }, [])

  return (
    <canvas ref={canvasRef} width={900} height={600} className="w-[900px] h-[600px]" />
  )
}

function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function getBaseRaster(project: paper.Project): paper.Raster | null {
  if (project.layers.length === 0) return null
  const base = project.layers[0]
  const rasters = base.getItems({ class: paper.Raster as any }) as any[]
  return (rasters[0] as paper.Raster) || null
}

