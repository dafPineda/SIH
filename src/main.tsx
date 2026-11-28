import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Fuentes empaquetadas con la app (no dependen de Google Fonts en tiempo de ejecución).
import '@fontsource-variable/fraunces'
import '@fontsource-variable/plus-jakarta-sans'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
