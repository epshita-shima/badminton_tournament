import { useEffect, useRef } from 'react'
import { getMatchSocket } from '../services/socket.js'
import { isSameMatchScoreboard } from '../utils/scoreboardSync.js'

export function useMatchScoreSocket(matchId, { token, onScoreboard, onReconnect } = {}) {
  const onScoreboardRef = useRef(onScoreboard)
  const onReconnectRef = useRef(onReconnect)

  useEffect(() => {
    onScoreboardRef.current = onScoreboard
    onReconnectRef.current = onReconnect
  }, [onScoreboard, onReconnect])

  useEffect(() => {
    if (!matchId) {
      return undefined
    }

    const socket = getMatchSocket({ token })
    const roomMatchId = String(matchId)
    let active = true

    function subscribe() {
      socket.emit('match:subscribe', { matchId: roomMatchId }, (ack) => {
        if (!active) {
          return
        }
        if (!ack?.success) {
          socket.emit('match:subscribe', { matchId: roomMatchId })
        }
      })
    }

    function handleConnect() {
      subscribe()
      onReconnectRef.current?.()
    }

    function handleScoreboard(scoreboard) {
      if (isSameMatchScoreboard(scoreboard, roomMatchId)) {
        onScoreboardRef.current?.(scoreboard)
      }
    }

    socket.on('connect', handleConnect)
    socket.on('match:scoreUpdated', handleScoreboard)

    if (socket.connected) {
      handleConnect()
    }

    return () => {
      active = false
      socket.off('connect', handleConnect)
      socket.off('match:scoreUpdated', handleScoreboard)
      if (socket.connected) {
        socket.emit('match:unsubscribe', { matchId: roomMatchId })
      }
    }
  }, [matchId, token])
}
