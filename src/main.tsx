import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/literata/opsz.css'
import '@fontsource-variable/golos-text'
import './styles/base.css'
import './styles/layout.css'
import './styles/home.css'
import './styles/menu.css'
import './styles/shop.css'
import './styles/pages.css'
import App from './App'
import { LangProvider } from './i18n/lang'
import { StoreProvider } from './store/store'

// анимации появления включаем только если пользователь не просил уменьшить движение
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const applyMotion = () => document.documentElement.classList.toggle('motion-ok', !motion.matches)
applyMotion()
motion.addEventListener('change', applyMotion)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <StoreProvider>
        <App />
      </StoreProvider>
    </LangProvider>
  </StrictMode>,
)
