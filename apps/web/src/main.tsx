import './index.css'
import '@fontsource-variable/libre-franklin/wght.css'
import '@fontsource-variable/crimson-pro/wght.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
