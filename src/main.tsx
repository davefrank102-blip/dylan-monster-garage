import { createRoot } from 'react-dom/client'
import App from './App'

// No StrictMode: it mounts effects twice in development, and a WebGL canvas cannot be reopened once its context is released.
createRoot(document.getElementById('root')!).render(<App />)
