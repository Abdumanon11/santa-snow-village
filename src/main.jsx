import { createRoot } from 'react-dom/client'
import '@fontsource/comfortaa/cyrillic-700.css'
import '@fontsource/comfortaa/latin-700.css'
import '@fontsource/nunito/cyrillic-600.css'
import '@fontsource/nunito/latin-600.css'
import '@fontsource/nunito/cyrillic-800.css'
import '@fontsource/nunito/latin-800.css'
import './styles/base.css'
import './styles/menu.css'
import './styles/hud.css'
import App from './App'
import { useGame } from './state/store'
import { rt } from './state/runtime'

// доступ для автотестов: только по адресу с ?debug
if (location.search.includes('debug')) window.__game = { useGame, rt }

createRoot(document.getElementById('root')).render(<App />)
