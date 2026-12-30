import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { MotionProvider } from './motion'
import { SimulationProvider } from './Simulation'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MotionProvider>
      <SimulationProvider>
        <App />
      </SimulationProvider>
    </MotionProvider>
  </React.StrictMode>,
)
