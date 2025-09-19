import { Reservation } from '@/stores/reservationStore'
import { Profile } from '@/stores/authStore'

export interface NotificationData {
  to: string
  subject: string
  message: string
  type: 'email' | 'whatsapp'
  template: 'reservation_created' | 'reservation_approved' | 'reservation_rejected' | 'reservation_reminder'
}

// Email notification service
export class EmailService {
  private static async sendEmail(data: NotificationData) {
    try {
      const response = await fetch('/api/notifications/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Failed to send email')
      }

      return { success: true }
    } catch (error) {
      console.error('Email sending failed:', error)
      return { success: false, error }
    }
  }

  static async sendReservationCreated(reservation: Reservation, user: Profile) {
    const subject = `Reservasi Dibuat - ${reservation.event_name}`
    const message = `
      Halo ${user.full_name},

      Reservasi Anda telah berhasil dibuat dengan detail sebagai berikut:

      📅 Acara: ${reservation.event_name}
      🏢 Ruangan: ${reservation.room?.name}
      📆 Tanggal: ${reservation.start_date} - ${reservation.end_date}
      ⏰ Waktu: ${reservation.start_time} - ${reservation.end_time}
      👥 Estimasi Tamu: ${reservation.estimated_guests} orang
      🏛️ Institusi: ${reservation.institution}

      Status: Menunggu Persetujuan Admin

      Reservasi Anda sedang dalam proses review oleh tim admin. Anda akan menerima notifikasi lebih lanjut setelah reservasi disetujui atau ditolak.

      Terima kasih,
      Tim Library Reservation System
    `

    return this.sendEmail({
      to: user.email,
      subject,
      message,
      type: 'email',
      template: 'reservation_created',
    })
  }

  static async sendReservationApproved(reservation: Reservation, user: Profile) {
    const subject = `Reservasi Disetujui - ${reservation.event_name}`
    const message = `
      Halo ${user.full_name},

      Kabar baik! Reservasi Anda telah DISETUJUI dengan detail sebagai berikut:

      📅 Acara: ${reservation.event_name}
      🏢 Ruangan: ${reservation.room?.name}
      📆 Tanggal: ${reservation.start_date} - ${reservation.end_date}
      ⏰ Waktu: ${reservation.start_time} - ${reservation.end_time}
      👥 Estimasi Tamu: ${reservation.estimated_guests} orang

      ✅ Status: DISETUJUI

      Silakan datang sesuai jadwal yang telah ditentukan. Pastikan untuk mematuhi aturan penggunaan ruangan.

      Jika ada pertanyaan, jangan ragu untuk menghubungi kami.

      Terima kasih,
      Tim Library Reservation System
    `

    return this.sendEmail({
      to: user.email,
      subject,
      message,
      type: 'email',
      template: 'reservation_approved',
    })
  }

  static async sendReservationRejected(reservation: Reservation, user: Profile, reason: string) {
    const subject = `Reservasi Ditolak - ${reservation.event_name}`
    const message = `
      Halo ${user.full_name},

      Mohon maaf, reservasi Anda telah DITOLAK dengan detail sebagai berikut:

      📅 Acara: ${reservation.event_name}
      🏢 Ruangan: ${reservation.room?.name}
      📆 Tanggal: ${reservation.start_date} - ${reservation.end_date}
      ⏰ Waktu: ${reservation.start_time} - ${reservation.end_time}

      ❌ Status: DITOLAK

      Alasan Penolakan:
      ${reason}

      Anda dapat membuat reservasi baru dengan menyesuaikan detail acara atau memilih waktu yang berbeda.

      Jika ada pertanyaan, silakan hubungi tim admin kami.

      Terima kasih,
      Tim Library Reservation System
    `

    return this.sendEmail({
      to: user.email,
      subject,
      message,
      type: 'email',
      template: 'reservation_rejected',
    })
  }

  static async sendReservationReminder(reservation: Reservation, user: Profile) {
    const subject = `Pengingat Reservasi - ${reservation.event_name}`
    const message = `
      Halo ${user.full_name},

      Ini adalah pengingat untuk reservasi Anda yang akan berlangsung besok:

      📅 Acara: ${reservation.event_name}
      🏢 Ruangan: ${reservation.room?.name}
      📆 Tanggal: ${reservation.start_date}
      ⏰ Waktu: ${reservation.start_time} - ${reservation.end_time}
      👥 Estimasi Tamu: ${reservation.estimated_guests} orang

      Pastikan untuk:
      ✓ Datang tepat waktu
      ✓ Membawa perlengkapan yang diperlukan
      ✓ Mematuhi aturan penggunaan ruangan
      ✓ Membersihkan ruangan setelah selesai

      Jika ada perubahan mendadak, segera hubungi tim admin.

      Terima kasih,
      Tim Library Reservation System
    `

    return this.sendEmail({
      to: user.email,
      subject,
      message,
      type: 'email',
      template: 'reservation_reminder',
    })
  }
}

// WhatsApp notification service
export class WhatsAppService {
  private static async sendWhatsApp(data: NotificationData) {
    try {
      const response = await fetch('/api/notifications/whatsapp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Failed to send WhatsApp message')
      }

      return { success: true }
    } catch (error) {
      console.error('WhatsApp sending failed:', error)
      return { success: false, error }
    }
  }

  static async sendReservationCreated(reservation: Reservation, user: Profile, phone: string) {
    const message = `
🏛️ *Library Reservation System*

Halo ${user.full_name},

Reservasi Anda telah berhasil dibuat:

📅 *${reservation.event_name}*
🏢 Ruangan: ${reservation.room?.name}
📆 ${reservation.start_date} - ${reservation.end_date}
⏰ ${reservation.start_time} - ${reservation.end_time}
👥 ${reservation.estimated_guests} orang

⏳ Status: *Menunggu Persetujuan*

Anda akan menerima notifikasi setelah admin memproses reservasi Anda.

Terima kasih! 🙏
    `.trim()

    return this.sendWhatsApp({
      to: phone,
      subject: 'Reservasi Dibuat',
      message,
      type: 'whatsapp',
      template: 'reservation_created',
    })
  }

  static async sendReservationApproved(reservation: Reservation, user: Profile, phone: string) {
    const message = `
🏛️ *Library Reservation System*

Halo ${user.full_name},

🎉 *RESERVASI DISETUJUI!*

📅 *${reservation.event_name}*
🏢 Ruangan: ${reservation.room?.name}
📆 ${reservation.start_date} - ${reservation.end_date}
⏰ ${reservation.start_time} - ${reservation.end_time}

✅ Status: *DISETUJUI*

Silakan datang sesuai jadwal. Pastikan mematuhi aturan penggunaan ruangan.

Terima kasih! 🙏
    `.trim()

    return this.sendWhatsApp({
      to: phone,
      subject: 'Reservasi Disetujui',
      message,
      type: 'whatsapp',
      template: 'reservation_approved',
    })
  }

  static async sendReservationRejected(reservation: Reservation, user: Profile, phone: string, reason: string) {
    const message = `
🏛️ *Library Reservation System*

Halo ${user.full_name},

😔 Mohon maaf, reservasi Anda ditolak:

📅 *${reservation.event_name}*
🏢 Ruangan: ${reservation.room?.name}
📆 ${reservation.start_date} - ${reservation.end_date}

❌ Status: *DITOLAK*

Alasan: ${reason}

Anda dapat membuat reservasi baru dengan menyesuaikan detail acara.

Terima kasih! 🙏
    `.trim()

    return this.sendWhatsApp({
      to: phone,
      subject: 'Reservasi Ditolak',
      message,
      type: 'whatsapp',
      template: 'reservation_rejected',
    })
  }
}

// Unified notification service
export class NotificationService {
  static async sendReservationCreated(reservation: Reservation, user: Profile) {
    const promises = []

    // Send email notification
    promises.push(EmailService.sendReservationCreated(reservation, user))

    // Send WhatsApp notification if phone number is available
    if (user.phone) {
      promises.push(WhatsAppService.sendReservationCreated(reservation, user, user.phone))
    }

    const results = await Promise.allSettled(promises)
    return results
  }

  static async sendReservationApproved(reservation: Reservation, user: Profile) {
    const promises = []

    // Send email notification
    promises.push(EmailService.sendReservationApproved(reservation, user))

    // Send WhatsApp notification if phone number is available
    if (user.phone) {
      promises.push(WhatsAppService.sendReservationApproved(reservation, user, user.phone))
    }

    const results = await Promise.allSettled(promises)
    return results
  }

  static async sendReservationRejected(reservation: Reservation, user: Profile, reason: string) {
    const promises = []

    // Send email notification
    promises.push(EmailService.sendReservationRejected(reservation, user, reason))

    // Send WhatsApp notification if phone number is available
    if (user.phone) {
      promises.push(WhatsAppService.sendReservationRejected(reservation, user, user.phone, reason))
    }

    const results = await Promise.allSettled(promises)
    return results
  }

  static async sendReservationReminder(reservation: Reservation, user: Profile) {
    const promises = []

    // Send email notification
    promises.push(EmailService.sendReservationReminder(reservation, user))

    const results = await Promise.allSettled(promises)
    return results
  }
}