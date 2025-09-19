import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

// Create transporter for email sending
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

export async function POST(request: NextRequest) {
  try {
    const { to, subject, message, template } = await request.json()

    if (!to || !subject || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if email configuration is available
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn('Email configuration not found, skipping email notification')
      return NextResponse.json(
        { success: true, message: 'Email configuration not available' },
        { status: 200 }
      )
    }

    const transporter = createTransporter()

    // Verify transporter configuration
    await transporter.verify()

    // Email template
    const htmlTemplate = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #1976d2 0%, #4caf50 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
          }
          .content {
            background: #f9f9f9;
            padding: 30px;
            border-radius: 0 0 10px 10px;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding: 20px;
            background: #e3f2fd;
            border-radius: 10px;
            font-size: 14px;
            color: #666;
          }
          .button {
            display: inline-block;
            background: #1976d2;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
          }
          .status-approved { color: #4caf50; font-weight: bold; }
          .status-rejected { color: #f44336; font-weight: bold; }
          .status-pending { color: #ff9800; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📚 Library Reservation System</h1>
          <p>Sistem Reservasi Ruangan Perpustakaan</p>
        </div>
        <div class="content">
          <pre style="white-space: pre-wrap; font-family: inherit;">${message}</pre>
        </div>
        <div class="footer">
          <p>
            <strong>Library Reservation System</strong><br>
            Email ini dikirim secara otomatis, mohon tidak membalas email ini.<br>
            Jika ada pertanyaan, hubungi admin di: <a href="mailto:admin@library.com">admin@library.com</a>
          </p>
        </div>
      </body>
      </html>
    `

    // Send email
    const info = await transporter.sendMail({
      from: `"Library Reservation System" <${process.env.SMTP_USER}>`,
      to: to,
      subject: subject,
      text: message,
      html: htmlTemplate,
    })

    console.log('Email sent:', info.messageId)

    return NextResponse.json(
      { success: true, messageId: info.messageId },
      { status: 200 }
    )
  } catch (error) {
    console.error('Email sending error:', error)
    return NextResponse.json(
      { error: 'Failed to send email', details: error },
      { status: 500 }
    )
  }
}