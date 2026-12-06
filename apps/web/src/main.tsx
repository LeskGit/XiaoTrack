import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Inter, self-hosted (variable font: every weight from 100 to 900 in one file)
import '@fontsource-variable/inter'
import './assets/css/index.css'
import { RouterProvider } from 'react-router-dom'
import { router } from '@/app/routing/router'
import { QueryProvider } from '@/app/providers/query'
import { AuthProvider } from '@/features/auth'
import { ToastViewport } from '@/components/toast'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <QueryProvider>
        <RouterProvider router={router} />
        <ToastViewport />
      </QueryProvider>
    </AuthProvider>
  </StrictMode>
)
