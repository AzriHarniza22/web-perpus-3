import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { to, message, template } = await request.json()

    if (!to || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if WhatsApp configuration is available
    if (!process.env.WHATSAPP_API_URL || !process.env.WHATSAPP_API_TOKEN) {
      console.warn('WhatsApp configuration not found, skipping WhatsApp notification')
      return NextResponse.json(
        { success: true, message: 'WhatsApp configuration not available' },
        { status: 200 }
      )
    }

    // Format phone number (remove non-digits and ensure it starts with country code)
    const formattedPhone = to.replace(/\D/g, '')
    const phoneNumber = formattedPhone.startsWith('62') ? formattedPhone : `62${formattedPhone.startsWith('0') ? formattedPhone.slice(1) : formattedPhone}`

    // Send WhatsApp message using external API
    const response = await fetch(process.env.WHATSAPP_API_URL!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
      },
      body: JSON.stringify({
        to: phoneNumber,
        message: message,
        template: template,
      }),
    })

    if (!response.ok) {
      throw new Error(`WhatsApp API error: ${response.statusText}`)
    }

    const result = await response.json()

    console.log('WhatsApp sent:', result)

    return NextResponse.json(
      { success: true, result },
      { status: 200 }
    )
  } catch (error) {
    console.error('WhatsApp sending error:', error)
    return NextResponse.json(
      { error: 'Failed to send WhatsApp message', details: error },
      { status: 500 }
    )
  }
}