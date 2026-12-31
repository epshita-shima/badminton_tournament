import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ImagePlus, Trash2, Upload } from 'lucide-react'
import { Button } from '../common/Button.jsx'
import { resolveMediaUrl } from '../../utils/media.js'
import { validateTournamentImage } from '../../utils/tournamentImage.js'

export function TournamentImageUpload({
  file,
  existingUrl = '',
  error = '',
  disabled = false,
  onSelect,
  onRemove,
  onError,
}) {
  const inputId = useId()
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const objectUrl = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file])
  const previewUrl = objectUrl || (existingUrl ? resolveMediaUrl(existingUrl) : '')

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [objectUrl])

  function openFilePicker() {
    if (!disabled) {
      inputRef.current?.click()
    }
  }

  function applyFile(nextFile) {
    const validationError = validateTournamentImage(nextFile)
    if (validationError) {
      onError?.(validationError)
      if (inputRef.current) {
        inputRef.current.value = ''
      }
      return
    }

    onError?.('')
    onSelect?.(nextFile)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  function handleInputChange(event) {
    const nextFile = event.target.files?.[0]
    if (nextFile) {
      applyFile(nextFile)
    }
  }

  function handleDrop(event) {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(false)
    if (disabled) {
      return
    }

    const nextFile = event.dataTransfer?.files?.[0]
    if (nextFile) {
      applyFile(nextFile)
    }
  }

  const hasImage = Boolean(previewUrl)

  return (
    <div className="md:col-span-2">
      <span className="ui-label">
        Tournament Cover Image
        <span className="ui-optional"> (optional)</span>
      </span>
      <div
        className={`ui-upload ${isDragging ? 'ui-upload-active' : ''} ${hasImage ? 'ui-upload-filled' : ''} ${error ? 'ui-upload-error' : ''}`}
        onDragEnter={(event) => {
          event.preventDefault()
          if (!disabled) {
            setIsDragging(true)
          }
        }}
        onDragOver={(event) => {
          event.preventDefault()
          if (!disabled) {
            setIsDragging(true)
          }
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          setIsDragging(false)
        }}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={disabled}
          onChange={handleInputChange}
        />

        {hasImage ? (
          <div className="ui-upload-preview">
            <img src={previewUrl} alt="Selected tournament cover" />
            <div className="ui-upload-preview-actions">
              <Button
                type="button"
                variant="light"
                size="sm"
                split={false}
                icon={Upload}
                disabled={disabled}
                onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  openFilePicker()
                }}
              >
                Replace image
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                split={false}
                icon={Trash2}
                disabled={disabled}
                onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  onRemove?.()
                }}
              >
                Remove image
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="ui-upload-empty"
            role="button"
            tabIndex={disabled ? -1 : 0}
            onClick={openFilePicker}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                openFilePicker()
              }
            }}
          >
            <span className="ui-upload-icon">
              <ImagePlus size={22} />
            </span>
            <span className="ui-upload-title">Drop a cover image here, or browse to upload</span>
            <span className="ui-upload-copy">JPG, JPEG, PNG, or WEBP. Maximum size 5 MB. One image only.</span>
            <Button
              type="button"
              variant="light"
              size="sm"
              split={false}
              icon={Upload}
              disabled={disabled}
              onClick={(event) => {
                event.preventDefault()
                event.stopPropagation()
                openFilePicker()
              }}
            >
              Browse Image
            </Button>
          </div>
        )}
      </div>
      {error ? <p className="mt-2 text-sm text-[var(--error)]">{error}</p> : null}
    </div>
  )
}
