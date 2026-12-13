import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Layout } from './components/Layout'
import Home from './pages/Home'

// Главная грузится сразу, остальные страницы — отдельными частями при первом переходе.
const page = (load: () => Promise<{ default: ComponentType }>) => ({
  lazy: { Component: async () => (await load()).default },
})

// Пока при первом заходе подгружается часть страницы — спокойная заглушка с логотипом
function PageFallback() {
  return (
    <div className="boot" aria-hidden="true">
      MŌRA
    </div>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    HydrateFallback: PageFallback,
    children: [
      { index: true, Component: Home },
      { path: 'menu', ...page(() => import('./pages/Menu')) },
      { path: 'menu/:id', ...page(() => import('./pages/Product')) },
      { path: 'cart', ...page(() => import('./pages/Cart')) },
      { path: 'checkout', ...page(() => import('./pages/Checkout')) },
      { path: 'reserve', ...page(() => import('./pages/Reserve')) },
      { path: 'about', ...page(() => import('./pages/About')) },
      { path: 'contacts', ...page(() => import('./pages/Contacts')) },
      { path: '*', ...page(() => import('./pages/NotFound')) },
    ],
  },
], {
  // на GitHub Pages сайт живёт в подпапке /mora-coffee/
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
})

export default function App() {
  return <RouterProvider router={router} />
}
