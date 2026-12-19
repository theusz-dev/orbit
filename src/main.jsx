import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { storage } from './utils/storage'
import { applyMotion } from './utils/motion'
import { applyLanguage } from './utils/i18n'
import { registerServiceWorker } from './utils/pwa'
import './index.css'
import './themes/styles/wallpapers-shared.css'
import './themes/styles/themes-fire-cosmic.css'
import './themes/styles/themes-art-celestial.css'

// Antes do primeiro render, para não haver um flash com animações ligadas
// ou idioma errado.
applyMotion(storage.get('motion_mode') || 'auto')
applyLanguage(storage.get('language') || 'auto')

registerServiceWorker()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
