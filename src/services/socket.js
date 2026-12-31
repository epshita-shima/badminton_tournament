import { io } from 'socket.io-client'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api'
const socketUrl = apiBaseUrl.replace(/\/api\/?$/, '')

let sharedSocket = null
let sharedToken = null

export function connectMatchSocket({ token } = {}) {
  return io(socketUrl, {
    transports: ['websocket', 'polling'],
    auth: token ? { token } : {},
  })
}

export function getMatchSocket({ token } = {}) {
  const nextToken = token || null

  if (sharedSocket && sharedToken !== nextToken) {
    sharedSocket.auth = nextToken ? { token: nextToken } : {}
    sharedSocket.disconnect()
    sharedSocket.connect()
    sharedToken = nextToken
    return sharedSocket
  }

  if (!sharedSocket) {
    sharedSocket = connectMatchSocket({ token: nextToken })
    sharedToken = nextToken
  }

  if (!sharedSocket.connected) {
    sharedSocket.connect()
  }

  return sharedSocket
}

export function acquireMatchSocket(options) {
  return getMatchSocket(options)
}

export function releaseMatchSocket() {
  // Keep the tab-level socket alive. Pages only remove their own listeners.
}
