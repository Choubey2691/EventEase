
import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import {
  Camera,
  CameraOff,
  RefreshCw,
  ShieldCheck,
  Ticket,
  User,
  MapPin,
  CalendarCheck,
  AlertCircle,
  CheckCircle,
  X,
  Volume2,
  SwitchCamera,
} from 'lucide-react'
import { bookingService } from '../services/bookingService'

// ==========================================
// SOUND NOTIFICATIONS
// ==========================================

const playScanSound = (type) => {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext

    if (!AudioContextClass) return

    const audioContext = new AudioContextClass()

    const sounds = {
      success: [880, 1174],
      warning: [520, 420],
      error: [220, 160],
    }

    const frequencies = sounds[type] || sounds.error

    const play = () => {
      frequencies.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator()
        const gain = audioContext.createGain()

        oscillator.connect(gain)
        gain.connect(audioContext.destination)

        oscillator.type = 'sine'
        oscillator.frequency.value = frequency

        const startTime = audioContext.currentTime + index * 0.17

        gain.gain.setValueAtTime(0.0001, startTime)
        gain.gain.exponentialRampToValueAtTime(
          0.22,
          startTime + 0.02
        )
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          startTime + 0.14
        )

        oscillator.start(startTime)
        oscillator.stop(startTime + 0.15)
      })

      window.setTimeout(() => {
        audioContext.close().catch(() => {})
      }, 700)
    }

    if (audioContext.state === 'suspended') {
      audioContext.resume().then(play).catch(() => {
        audioContext.close().catch(() => {})
      })
    } else {
      play()
    }
  } catch (error) {
    console.warn('Scan sound error:', error)
  }
}

// ==========================================
// QR SCANNER COMPONENT
// ==========================================

const QrScanner = () => {
  const scannerRef = useRef(null)
  const mountedRef = useRef(false)
  const processingRef = useRef(false)
  const notificationTimerRef = useRef(null)
  const cameraSwitchRef = useRef(false)

  const [loading, setLoading] = useState(false)
  const [manualId, setManualId] = useState('')
  const [cameraError, setCameraError] = useState('')
  const [cameraActive, setCameraActive] = useState(false)
  const [result, setResult] = useState(null)
  const [notification, setNotification] = useState(null)

  const [cameras, setCameras] = useState([])
  const [selectedCameraId, setSelectedCameraId] = useState('')

  // ========================================
  // POPUP NOTIFICATION
  // ========================================

  const showNotification = (type, message) => {
    if (!mountedRef.current) return

    setNotification({ type, message })

    if (notificationTimerRef.current) {
      window.clearTimeout(notificationTimerRef.current)
    }

    notificationTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) {
        setNotification(null)
      }
    }, 5000)
  }

  // ========================================
  // VERIFY TICKET
  // ========================================

  const verify = async (bookingId) => {
    const id = String(bookingId || '').trim()

    if (!id) {
      setResult({
        type: 'error',
        message: 'Please provide a valid Booking ID.',
        data: null,
      })

      playScanSound('error')
      showNotification('error', 'Please provide a valid Booking ID.')
      return
    }

    if (processingRef.current) return

    processingRef.current = true
    setLoading(true)
    setResult(null)
    setCameraError('')

    try {
      const response = await bookingService.verifyTicket(id)
      const ticket = response.data.ticket

      if (!mountedRef.current) return

      setResult({
        type: 'success',
        message:
          response.data.message ||
          'Ticket verified successfully. Entry allowed.',
        data: ticket || null,
      })

      playScanSound('success')

      showNotification(
        'success',
        `Ticket verified! Entry allowed. Booking ID: ${
          ticket?.bookingId || id
        }`
      )

      setManualId('')
    } catch (error) {
      if (!mountedRef.current) return

      const message =
        error.response?.data?.message ||
        'Unable to verify ticket. Please try again.'

      const alreadyScanned =
        message.toLowerCase().includes('already been scanned') ||
        message.toLowerCase().includes('already scanned')

      const type = alreadyScanned ? 'warning' : 'error'

      setResult({
        type,
        message,
        data: error.response?.data?.ticket || null,
      })

      playScanSound(type)

      showNotification(
        type,
        alreadyScanned
          ? 'This ticket has already been scanned!'
          : message
      )
    } finally {
      processingRef.current = false

      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }

  // ========================================
  // GET AVAILABLE CAMERAS
  // ========================================

  const loadCameras = async () => {
    try {
      const devices = await Html5Qrcode.getCameras()

      if (!mountedRef.current) return []

      setCameras(devices || [])
      return devices || []
    } catch (error) {
      console.error('Camera detection error:', error)
      throw error
    }
  }

  // ========================================
  // START CAMERA
  // ========================================

  const startScanner = async (cameraIdOverride = '') => {
    if (scannerRef.current || loading) return

    setCameraError('')
    setResult(null)

    let scanner = null

    try {
      const devices = await loadCameras()

      if (!mountedRef.current) return

      if (!devices.length) {
        throw new Error('No camera found on this device.')
      }

      // Prefer rear camera on mobile
      const rearCamera = devices.find((camera) =>
        /back|rear|environment|world/i.test(camera.label)
      )

      const cameraId =
        cameraIdOverride ||
        selectedCameraId ||
        rearCamera?.id ||
        devices[0].id

      scanner = new Html5Qrcode('eventease-qr-reader')
      scannerRef.current = scanner

      await scanner.start(
        cameraId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1,
        },
        (decodedText) => {
          let bookingId = decodedText

          try {
            const payload = JSON.parse(decodedText)

            if (payload.bookingId) {
              bookingId = payload.bookingId
            }
          } catch {
            // Plain Booking IDs are supported.
          }

          verify(bookingId)
        },
        () => {}
      )

      if (mountedRef.current) {
        setSelectedCameraId(cameraId)
        setCameraActive(true)
      }
    } catch (error) {
      if (scannerRef.current === scanner) {
        scannerRef.current = null
      }

      try {
        if (scanner?.isScanning) {
          await scanner.stop()
        }

        scanner?.clear()
      } catch {
        // Ignore cleanup errors.
      }

      if (mountedRef.current) {
        setCameraActive(false)
        setCameraError(
          error.message ||
          'Unable to access camera. Check browser permissions.'
        )
      }
    }
  }

  // ========================================
  // STOP CAMERA
  // ========================================

  const stopScanner = async () => {
    const scanner = scannerRef.current

    if (!scanner) return

    scannerRef.current = null

    try {
      if (scanner.isScanning) {
        await scanner.stop()
      }

      scanner.clear()
    } catch (error) {
      console.warn('Unable to stop scanner:', error)
    } finally {
      if (mountedRef.current) {
        setCameraActive(false)
      }
    }
  }

  // ========================================
  // SWITCH CAMERA
  // ========================================

  const handleCameraChange = async (event) => {
    const cameraId = event.target.value

    if (!cameraId || cameraSwitchRef.current) return

    cameraSwitchRef.current = true
    setCameraError('')

    try {
      await stopScanner()

      if (!mountedRef.current) return

      setSelectedCameraId(cameraId)

      // Small delay for camera release
      await new Promise((resolve) => setTimeout(resolve, 300))

      if (mountedRef.current) {
        await startScanner(cameraId)
      }
    } finally {
      cameraSwitchRef.current = false
    }
  }

  // ========================================
  // MANUAL VERIFICATION
  // ========================================

  const handleManualSubmit = (event) => {
    event.preventDefault()
    verify(manualId)
  }

  // ========================================
  // CLEANUP
  // ========================================

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false

      if (notificationTimerRef.current) {
        window.clearTimeout(notificationTimerRef.current)
      }

      const scanner = scannerRef.current
      scannerRef.current = null

      if (scanner) {
        const cleanup = async () => {
          try {
            if (scanner.isScanning) {
              await scanner.stop()
            }

            scanner.clear()
          } catch (error) {
            console.warn('Scanner cleanup:', error)
          }
        }

        cleanup()
      }
    }
  }, [])

  // ========================================
  // NOTIFICATION COLORS
  // ========================================

  const notificationStyles = {
    success: 'border-green-300 bg-green-50 text-green-800',
    warning: 'border-yellow-300 bg-yellow-50 text-yellow-800',
    error: 'border-red-300 bg-red-50 text-red-800',
  }

  return (
    <div className="space-y-6">

      {/* TOAST NOTIFICATION */}

      {notification && (
        <div
          role="alert"
          aria-live="assertive"
          className={`fixed right-4 top-4 z-[9999] flex w-[calc(100%-2rem)] max-w-md items-start gap-3 rounded-xl border p-4 shadow-xl ${notificationStyles[notification.type]}`}
        >
          {notification.type === 'success' ? (
            <CheckCircle className="h-6 w-6 shrink-0" />
          ) : (
            <AlertCircle className="h-6 w-6 shrink-0" />
          )}

          <div className="min-w-0 flex-1">
            <p className="font-bold">
              {notification.type === 'success'
                ? 'Ticket Verified!'
                : notification.type === 'warning'
                  ? 'Already Scanned!'
                  : 'Verification Failed!'}
            </p>

            <p className="mt-1 text-sm">
              {notification.message}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Close notification"
            className="rounded-lg p-1 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* HEADER */}

      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          QR Ticket Scanner
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Scan attendee tickets or enter a Booking ID manually.
        </p>

        <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
          <Volume2 className="h-4 w-4" />
          Sound notifications enabled
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">

        {/* CAMERA SCANNER */}

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

          <div className="mb-4 flex items-center gap-2">
            <Camera className="h-5 w-5 text-indigo-600" />

            <h3 className="font-semibold text-gray-900">
              Camera Scanner
            </h3>
          </div>

          <div
            id="eventease-qr-reader"
            className="min-h-[280px] overflow-hidden rounded-xl bg-gray-100"
          />

          {/* CAMERA SELECTOR */}

          {cameras.length > 1 && (
            <div className="mt-4">
              <label
                htmlFor="cameraSelect"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Select Camera
              </label>

              <div className="flex items-center gap-2">
                <SwitchCamera className="h-5 w-5 shrink-0 text-indigo-600" />

                <select
                  id="cameraSelect"
                  value={selectedCameraId}
                  onChange={handleCameraChange}
                  disabled={cameraSwitchRef.current}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm"
                >
                  {cameras.map((camera, index) => (
                    <option key={camera.id} value={camera.id}>
                      {camera.label ||
                        `Camera ${index + 1}`}
                    </option>
                  ))}
                </select>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Select Back Camera or Front Camera to switch.
              </p>
            </div>
          )}

          {cameraError && (
            <div className="mt-3 flex gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              {cameraError}
            </div>
          )}

          {/* CAMERA BUTTONS */}

          <div className="mt-4 flex flex-wrap gap-3">
            {!cameraActive ? (
              <button
                type="button"
                onClick={() => startScanner()}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Camera className="h-4 w-4" />
                Start Camera
              </button>
            ) : (
              <button
                type="button"
                onClick={stopScanner}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                <CameraOff className="h-4 w-4" />
                Stop Camera
              </button>
            )}
          </div>
        </section>

        {/* MANUAL VERIFICATION */}

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

          <div className="mb-4 flex items-center gap-2">
            <Ticket className="h-5 w-5 text-indigo-600" />

            <h3 className="font-semibold text-gray-900">
              Manual Verification
            </h3>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="bookingId"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Booking ID
              </label>

              <input
                id="bookingId"
                type="text"
                value={manualId}
                onChange={(event) => setManualId(event.target.value)}
                placeholder="EE-xxxxxxxx-xxxx-xxxx-xxxx"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !manualId.trim()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Verify Ticket
                </>
              )}
            </button>
          </form>

          <p className="mt-4 text-xs text-gray-500">
            A ticket is accepted only if the backend confirms its
            payment and booking status.
          </p>
        </section>
      </div>

      {/* VERIFICATION RESULT */}

      {result && (
        <section
          className={`rounded-2xl border p-5 ${
            result.type === 'success'
              ? 'border-green-200 bg-green-50'
              : result.type === 'warning'
                ? 'border-yellow-200 bg-yellow-50'
                : 'border-red-200 bg-red-50'
          }`}
        >
          <div className="flex items-start gap-3">
            {result.type === 'success' ? (
              <CheckCircle className="h-6 w-6 shrink-0 text-green-600" />
            ) : (
              <AlertCircle
                className={`h-6 w-6 shrink-0 ${
                  result.type === 'warning'
                    ? 'text-yellow-600'
                    : 'text-red-600'
                }`}
              />
            )}

            <div className="min-w-0 flex-1">
              <h3
                className={`font-bold ${
                  result.type === 'success'
                    ? 'text-green-800'
                    : result.type === 'warning'
                      ? 'text-yellow-800'
                      : 'text-red-800'
                }`}
              >
                {result.type === 'success'
                  ? 'Ticket Verified - Entry Allowed'
                  : result.type === 'warning'
                    ? 'Ticket Already Scanned'
                    : 'Verification Failed'}
              </h3>

              <p className="mt-1 text-sm text-gray-700">
                {result.message}
              </p>

              {result.data && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      label: 'Booking ID',
                      value: result.data.bookingId,
                      icon: Ticket,
                    },
                    {
                      label: 'Attendee',
                      value: result.data.attendee,
                      icon: User,
                    },
                    {
                      label: 'Event',
                      value: result.data.event,
                      icon: CalendarCheck,
                    },
                    {
                      label: 'Venue',
                      value: result.data.venue,
                      icon: MapPin,
                    },
                    {
                      label: 'Tickets',
                      value: result.data.ticketQuantity,
                      icon: Ticket,
                    },
                  ].map(({ label, value, icon: Icon }) => (
                    <div
                      key={label}
                      className="rounded-lg border border-gray-200 bg-white p-3"
                    >
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Icon className="h-4 w-4" />
                        {label}
                      </div>

                      <p className="mt-1 break-words text-sm font-semibold text-gray-900">
                        {value ?? '—'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default QrScanner
