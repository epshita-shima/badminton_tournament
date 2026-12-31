import { useEffect } from 'react'
import { getDocumentTitle } from '../utils/navigationMeta.js'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = getDocumentTitle(title)
  }, [title])
}
