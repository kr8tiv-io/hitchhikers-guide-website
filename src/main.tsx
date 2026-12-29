import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/archivo/700.css'
import '@fontsource/archivo/800.css'
import '@fontsource-variable/inter/wght.css'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <ErrorBoundary
        fallback={
          <p className="boot-fallback">
            The interactive layer failed to start. Use the heading, sample link, and footer already on this page.
          </p>
        }
        onError={() => {
          document.getElementById('static-shell')?.removeAttribute('hidden')
        }}
      >
        <App />
      </ErrorBoundary>
    </StrictMode>,
  )
}
