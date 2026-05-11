import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Framework7 from 'framework7/lite-bundle'
import Framework7React from 'framework7-react'
import 'framework7/css/bundle'
import './index.css'
import App from './App.tsx'

const installFramework7 = Framework7.use.bind(Framework7)
installFramework7(Framework7React)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
