import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import App from './App.jsx'
import { AuthBootstrap } from './components/auth/AuthBootstrap.jsx'
import { ThemeProvider } from './features/theme/ThemeProvider.jsx'
import { store } from './store.js'
import 'sweetalert2/dist/sweetalert2.min.css'
import './styles/index.css'
import './styles/sweetalert.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <AuthBootstrap>
          <App />
        </AuthBootstrap>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
)
