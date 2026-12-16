
const verify = async (bookingId) => {
  // Empty Booking ID validation
  if (!bookingId || !bookingId.trim()) {
    setResult({
      type: 'error',
      message: 'Please provide a valid Booking ID.',
      data: null,
    })
    return
  }

  // Prevent multiple verification requests
  if (loading) return

  setLoading(true)
  setResult(null)
  setCameraError('')

  try {
    // Call backend ticket verification API
    const response = await bookingService.verifyTicket(
      bookingId.trim()
    )

    // Read successful backend response
    const ticket = response.data.ticket

    setResult({
      type: 'success',
      message:
        response.data.message ||
        'Ticket verified successfully. Entry allowed.',
      data: ticket
        ? {
            attendee: ticket.attendee,
            bookingId: ticket.bookingId,
            event: ticket.event,
            venue: ticket.venue,
            ticketQuantity: ticket.ticketQuantity,
            scannedAt: ticket.scannedAt,
            isScanned: ticket.isScanned,
          }
        : null,
    })

    // Clear manual input after successful verification
    setManualId('')
  } catch (error) {
    // Handle backend errors, including already-scanned tickets
    setResult({
      type: 'error',
      message:
        error.response?.data?.message ||
        'Unable to verify ticket. Please try again.',
      data: error.response?.data?.ticket || null,
    })
  } finally {
    setLoading(false)
  }
}
