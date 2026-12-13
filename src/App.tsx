import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Reserve from './pages/Reserve'
import About from './pages/About'
import Contacts from './pages/Contacts'
import NotFound from './pages/NotFound'

const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: 'menu', Component: Menu },
      { path: 'menu/:id', Component: Product },
      { path: 'cart', Component: Cart },
      { path: 'checkout', Component: Checkout },
      { path: 'reserve', Component: Reserve },
      { path: 'about', Component: About },
      { path: 'contacts', Component: Contacts },
      { path: '*', Component: NotFound },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
