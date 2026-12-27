import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { Home } from './pages/Home'

const Preview = import.meta.env.DEV ? lazy(() => import('./pages/DesignSystem')) : null

export function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        {Preview && <Route path="/design-system" element={<Preview />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
