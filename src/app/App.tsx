import { Outlet, ScrollRestoration } from 'react-router-dom'
import { DayframeProvider } from './DayframeProvider'

/**
 * Root application frame. Owns the shared data store and global scroll
 * behaviour, then renders the active route. Per-page chrome (headers, bottom
 * nav) lives inside each page so the landing and the app shell can diverge.
 */
export default function App() {
  return (
    <DayframeProvider>
      <Outlet />
      <ScrollRestoration />
    </DayframeProvider>
  )
}
