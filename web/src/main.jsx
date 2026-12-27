import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/theme.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { APP_NAME } from './lib/brand'
import './styles/theme.css'
import './styles/ui.css'

document.title = APP_NAME

createRoot(document.getElementById('root')).render(
<StrictMode>
  <BrowserRouter>
    <App />
  </BrowserRouter>
</StrictMode>,
)