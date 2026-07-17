import { useEffect, useRef, useState } from 'react'

const WIDGET_SRC = 'https://upload-widget.cloudinary.com/global/all.js'
const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

// Cloudinary 위젯 스크립트를 한 번만 로드
function loadWidgetScript() {
  return new Promise((resolve, reject) => {
    if (window.cloudinary) return resolve()
    const existing = document.querySelector(`script[src="${WIDGET_SRC}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', reject)
      return
    }
    const script = document.createElement('script')
    script.src = WIDGET_SRC
    script.async = true
    script.onload = () => resolve()
    script.onerror = reject
    document.body.appendChild(script)
  })
}

// onUpload(secureUrl) 콜백으로 업로드된 이미지 URL을 전달한다.
export function useCloudinaryUpload(onUpload) {
  const [ready, setReady] = useState(false)
  const widgetRef = useRef(null)
  const configured = Boolean(cloudName && uploadPreset)

  useEffect(() => {
    if (!configured) return
    let mounted = true
    loadWidgetScript()
      .then(() => mounted && setReady(true))
      .catch(() => mounted && setReady(false))
    return () => {
      mounted = false
    }
  }, [configured])

  const open = () => {
    if (!ready || !window.cloudinary) return
    if (!widgetRef.current) {
      widgetRef.current = window.cloudinary.createUploadWidget(
        {
          cloudName,
          uploadPreset,
          sources: ['local', 'url', 'camera'],
          multiple: false,
          maxFileSize: 5_000_000,
          clientAllowedFormats: ['png', 'jpg', 'jpeg', 'webp', 'gif'],
        },
        (error, result) => {
          if (!error && result?.event === 'success') {
            onUpload(result.info.secure_url)
          }
        }
      )
    }
    widgetRef.current.open()
  }

  return { open, ready, configured }
}
