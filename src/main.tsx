// Import: index.css per ultimo, perché deve poter sovrascrivere Bootstrap
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.min.css'
import '@fontsource-variable/figtree/wght.css'
import './index.css'
import App from './App'
import { store } from './store/store'
import ThemeProvider from './theme/ThemeProvider'

// Avvio; il ! dice a TypeScript che #root esiste: è scritto in index.html
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
)
