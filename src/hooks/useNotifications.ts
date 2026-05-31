import { useCallback, useState } from 'react'

export type NotificationStatus =
  | 'unsupported'
  | 'default'
  | 'granted'
  | 'denied'

export interface NotificationsApi {
  supported: boolean
  status: NotificationStatus
  /** Ask the browser for permission; resolves to the resulting status. */
  request: () => Promise<NotificationStatus>
  /** Show a local notification (no-op unless permission is granted). */
  notify: (title: string, options?: NotificationOptions) => void
}

const isSupported = (): boolean =>
  typeof window !== 'undefined' && 'Notification' in window

/**
 * Thin wrapper over the browser Notification API. Strictly local: no service
 * worker, no server push, no scheduling. Every call is guarded so an absent or
 * throwing API can never crash the app.
 */
export function useNotifications(): NotificationsApi {
  const supported = isSupported()
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    supported ? Notification.permission : 'default',
  )

  const status: NotificationStatus = supported ? permission : 'unsupported'

  const request = useCallback(async (): Promise<NotificationStatus> => {
    if (!isSupported()) return 'unsupported'
    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      return result
    } catch {
      return Notification.permission
    }
  }, [])

  const notify = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (!isSupported() || Notification.permission !== 'granted') return
      try {
        new Notification(title, options)
      } catch {
        // Some browsers only allow notifications from a service worker — ignore.
      }
    },
    [],
  )

  return { supported, status, request, notify }
}
