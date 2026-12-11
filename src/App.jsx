import Scene3D from './components/Scene3D'
import UIOverlay from './components/UIOverlay'

export default function App() {
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      <div className="absolute inset-0">
        <Scene3D />
      </div>
      <UIOverlay />
    </div>
  )
}
