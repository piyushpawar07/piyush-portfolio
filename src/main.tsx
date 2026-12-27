import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { MotionConfig } from 'motion/react'
import { App } from './App'
import { transition } from './components/animations/motion'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user" transition={transition}>
        <App />
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
)
