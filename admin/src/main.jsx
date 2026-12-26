import '@fontsource-variable/dm-sans'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import StaffProvider from './context/StaffProvider.jsx'
import AppContextProvider from './context/AppContext.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <StaffProvider role="admin">
      <StaffProvider role="doctor">
        <AppContextProvider>
          <App />
        </AppContextProvider>
      </StaffProvider>
    </StaffProvider>
  </BrowserRouter>,
)
