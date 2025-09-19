import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'

export async function POST(request: NextRequest) {
  try {
    const { format, dateRange, data } = await request.json()

    if (!format || !data) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    switch (format) {
      case 'excel':
        return await exportExcel(data, dateRange)
      case 'pdf':
        return await exportPDF(data, dateRange)
      case 'csv':
        return await exportCSV(data, dateRange)
      default:
        return NextResponse.json(
          { error: 'Unsupported format' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    )
  }
}

async function exportExcel(data: any, dateRange: string) {
  const workbook = XLSX.utils.book_new()

  // Summary sheet
  const summaryData = [
    ['Library Reservation System - Analytics Report'],
    ['Generated on:', new Date().toLocaleDateString('id-ID')],
    ['Period:', `Last ${dateRange} days`],
    [''],
    ['Summary Statistics'],
    ['Total Reservations', data.totalReservations],
    ['Approved Reservations', data.approvedReservations],
    ['Rejected Reservations', data.rejectedReservations],
    ['Completed Reservations', data.completedReservations],
    ['Pending Reservations', data.pendingReservations],
    [''],
    ['Approval Rate', `${Math.round((data.approvedReservations / data.totalReservations) * 100)}%`],
    ['Completion Rate', `${Math.round((data.completedReservations / data.totalReservations) * 100)}%`],
  ]

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData)
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary')

  // Room utilization sheet
  const roomData = [
    ['Room Name', 'Reservations', 'Percentage'],
    ...data.roomUtilization.map((room: any) => [
      room.room,
      room.count,
      `${room.percentage}%`
    ])
  ]

  const roomSheet = XLSX.utils.aoa_to_sheet(roomData)
  XLSX.utils.book_append_sheet(workbook, roomSheet, 'Room Utilization')

  // Monthly trends sheet
  const monthlyData = [
    ['Month', 'Total Reservations', 'Approved', 'Rejected'],
    ...data.monthlyTrends.map((month: any) => [
      month.month,
      month.reservations,
      month.approved,
      month.rejected
    ])
  ]

  const monthlySheet = XLSX.utils.aoa_to_sheet(monthlyData)
  XLSX.utils.book_append_sheet(workbook, monthlySheet, 'Monthly Trends')

  // Institution stats sheet
  const institutionData = [
    ['Institution', 'Reservations'],
    ...data.institutionStats.map((inst: any) => [
      inst.institution,
      inst.count
    ])
  ]

  const institutionSheet = XLSX.utils.aoa_to_sheet(institutionData)
  XLSX.utils.book_append_sheet(workbook, institutionSheet, 'Top Institutions')

  // Generate Excel file
  const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

  return new NextResponse(excelBuffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename=library-analytics-${new Date().toISOString().split('T')[0]}.xlsx`,
    },
  })
}

async function exportPDF(data: any, dateRange: string) {
  const pdf = new jsPDF()

  // Title
  pdf.setFontSize(20)
  pdf.text('Library Reservation System', 20, 30)
  pdf.setFontSize(16)
  pdf.text('Analytics Report', 20, 45)

  // Date and period
  pdf.setFontSize(12)
  pdf.text(`Generated on: ${new Date().toLocaleDateString('id-ID')}`, 20, 60)
  pdf.text(`Period: Last ${dateRange} days`, 20, 70)

  // Summary statistics
  pdf.setFontSize(14)
  pdf.text('Summary Statistics', 20, 90)
  pdf.setFontSize(10)
  
  let yPos = 105
  const summaryStats = [
    ['Total Reservations', data.totalReservations],
    ['Approved Reservations', data.approvedReservations],
    ['Rejected Reservations', data.rejectedReservations],
    ['Completed Reservations', data.completedReservations],
    ['Pending Reservations', data.pendingReservations],
  ]

  summaryStats.forEach(([label, value]) => {
    pdf.text(`${label}: ${value}`, 20, yPos)
    yPos += 10
  })

  // Room utilization
  yPos += 10
  pdf.setFontSize(14)
  pdf.text('Room Utilization', 20, yPos)
  yPos += 15
  pdf.setFontSize(10)

  data.roomUtilization.slice(0, 10).forEach((room: any) => {
    pdf.text(`${room.room}: ${room.count} (${room.percentage}%)`, 20, yPos)
    yPos += 10
  })

  // Add new page if needed
  if (yPos > 250) {
    pdf.addPage()
    yPos = 30
  }

  // Monthly trends
  yPos += 10
  pdf.setFontSize(14)
  pdf.text('Monthly Trends', 20, yPos)
  yPos += 15
  pdf.setFontSize(10)

  data.monthlyTrends.forEach((month: any) => {
    pdf.text(`${month.month}: ${month.reservations} total, ${month.approved} approved`, 20, yPos)
    yPos += 10
  })

  const pdfBuffer = pdf.output('arraybuffer')

  return new NextResponse(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=library-analytics-${new Date().toISOString().split('T')[0]}.pdf`,
    },
  })
}

async function exportCSV(data: any, dateRange: string) {
  const csvData = [
    ['Library Reservation System - Analytics Report'],
    [`Generated on: ${new Date().toLocaleDateString('id-ID')}`],
    [`Period: Last ${dateRange} days`],
    [''],
    ['Summary Statistics'],
    ['Metric', 'Value'],
    ['Total Reservations', data.totalReservations],
    ['Approved Reservations', data.approvedReservations],
    ['Rejected Reservations', data.rejectedReservations],
    ['Completed Reservations', data.completedReservations],
    ['Pending Reservations', data.pendingReservations],
    [''],
    ['Room Utilization'],
    ['Room Name', 'Reservations', 'Percentage'],
    ...data.roomUtilization.map((room: any) => [
      room.room,
      room.count,
      `${room.percentage}%`
    ]),
    [''],
    ['Monthly Trends'],
    ['Month', 'Total Reservations', 'Approved', 'Rejected'],
    ...data.monthlyTrends.map((month: any) => [
      month.month,
      month.reservations,
      month.approved,
      month.rejected
    ]),
  ]

  const csvContent = csvData.map(row => 
    row.map(cell => `"${cell}"`).join(',')
  ).join('\n')

  return new NextResponse(csvContent, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename=library-analytics-${new Date().toISOString().split('T')[0]}.csv`,
    },
  })
}