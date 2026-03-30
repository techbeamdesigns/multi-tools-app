import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { BackgroundRemovalProvider } from './context/BackgroundRemovalContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BackgroundRemovalProvider>
        <App />
      </BackgroundRemovalProvider>
    </AuthProvider>
  </StrictMode>,
)
