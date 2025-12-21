import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import PLLabApp from './pllab/PLLabApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PLLabApp />
  </StrictMode>,
)
