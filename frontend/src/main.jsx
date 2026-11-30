import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import PublicSite from './components/public/PublicSite.jsx'

// "/admin" -> staff CRM, everything else -> public customer website
const isAdmin = window.location.pathname.startsWith('/admin')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isAdmin ? <App /> : <PublicSite />}
  </StrictMode>,
)
