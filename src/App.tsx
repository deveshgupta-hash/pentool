import './index.css'
import LayersPanel from './components/LayersPanel'
import Toolbar from './components/Toolbar'
import CanvasStage from './canvas/CanvasStage'
import BoundingBoxHint from './components/BoundingBoxHint'

function App() {
  return (
    <div className="h-screen w-screen flex">
      <aside className="w-64 border-r border-neutral-200 p-3">
        <div className="font-semibold mb-2">Layers</div>
        <LayersPanel />
      </aside>
      <main className="flex-1 flex flex-col">
        <Toolbar />
        <div className="flex-1 grid place-items-center bg-neutral-50">
          <div className="relative w-[900px] h-[600px] checkerboard">
            <CanvasStage />
            <BoundingBoxHint />
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
