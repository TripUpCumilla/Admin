import React, { useState } from 'react';
import { useEventStore } from '../store/useEventStore';
import { useGuestStore } from '../store/useGuestStore';
import { useExpenseStore } from '../store/useExpenseStore';
import { motion } from 'motion/react';
import { FileText, Download, Calendar, Filter, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import jsPDF from 'jspdf';
import domtoimage from 'dom-to-image-more';

export default function Reports() {
  const { events } = useEventStore();
  const { guests } = useGuestStore();
  const { expenses } = useExpenseStore();
  
  const [reportType, setReportType] = useState<'monthly' | 'event' | 'daily'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));
  const [selectedEventId, setSelectedEventId] = useState('');

  const filteredEvents = events.filter(e => {
    if (reportType === 'monthly') return e.departureDate.startsWith(selectedMonth);
    if (reportType === 'event') return e.id === selectedEventId;
    return true;
  });

  const reportData = filteredEvents.map(event => {
    const eventGuests = guests.filter(g => g.eventId === event.id);
    const eventExpenses = expenses.filter(e => e.eventId === event.id);
    const revenue = eventGuests.reduce((sum, g) => sum + (g.seatsCount * event.seatPrice), 0);
    const expense = eventExpenses.reduce((sum, e) => sum + e.amount, 0);
    return {
      ...event,
      revenue,
      expense,
      profit: revenue - expense,
      guestCount: eventGuests.length,
      seatsBooked: eventGuests.reduce((sum, g) => sum + g.seatsCount, 0)
    };
  });

  const totalRevenue = reportData.reduce((sum, r) => sum + r.revenue, 0);
  const totalExpense = reportData.reduce((sum, r) => sum + r.expense, 0);
  const totalProfit = totalRevenue - totalExpense;

  const downloadReport = async () => {
    const element = document.getElementById('report-content');
    if (!element) return;

    try {
      const dataUrl = await domtoimage.toPng(element, {
        bgcolor: '#ffffff',
        quality: 1,
        style: {
          'font-family': 'sans-serif',
          'color': '#000000'
        }
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      
      // Add custom header
      pdf.setFontSize(22);
      pdf.setTextColor(255, 77, 166); // #ff4da6
      pdf.text('Trip Up Cumilla', pdfWidth / 2, 20, { align: 'center' });
      
      pdf.setFontSize(12);
      pdf.setTextColor(100, 100, 100);
      pdf.text('Your One and Only Trusted Travel Partner', pdfWidth / 2, 28, { align: 'center' });
      
      pdf.setDrawColor(200, 200, 200);
      pdf.line(20, 35, pdfWidth - 20, 35);

      pdf.setFontSize(14);
      pdf.setTextColor(0, 0, 0);
      pdf.text(`Business Report - ${reportType.toUpperCase()}`, 20, 45);
      pdf.setFontSize(10);
      pdf.text(`Generated on: ${new Date().toLocaleString()}`, 20, 52);

      const imgProps = pdf.getImageProperties(dataUrl);
      const h = (imgProps.height * (pdfWidth - 40)) / imgProps.width;
      
      pdf.addImage(dataUrl, 'PNG', 20, 60, pdfWidth - 40, h);
      pdf.save(`TripUp-Report-${reportType}-${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error('PDF Export failed:', error);
      alert('PDF Export failed. Please try again.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Reports</h1>
          <p className="text-gray-500">Generate and download financial and operational reports.</p>
        </div>
        <button
          onClick={downloadReport}
          className="bg-[#ff4da6] hover:bg-[#ff85c2] text-white px-6 py-3 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-[#ff4da6]/20"
        >
          <Download className="w-5 h-5" />
          Download PDF Report
        </button>
      </div>

      <div className="bg-[#1a1a24] p-6 rounded-3xl border border-white/5 flex flex-wrap gap-6 items-end">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400 flex items-center gap-2">
            <Filter className="w-4 h-4" /> Report Type
          </label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value as any)}
            className="bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] text-white min-w-[150px]"
          >
            <option value="monthly">Monthly Report</option>
            <option value="event">Event-wise Report</option>
            <option value="daily">All Time Summary</option>
          </select>
        </div>

        {reportType === 'monthly' && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Select Month
            </label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] text-white"
            />
          </div>
        )}

        {reportType === 'event' && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Select Event
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] text-white min-w-[200px]"
            >
              <option value="">Choose an event</option>
              {events.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
        )}
      </div>

      <div id="report-content" className="bg-[#1a1a24] p-10 rounded-3xl border border-white/5 space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black text-[#ff4da6]">Trip Up Cumilla</h2>
          <p className="text-gray-400 italic">আপনার ভ্রমণের একমাত্র বিশ্বস্ত প্রতিষ্ঠান কুমিল্লা, বাংলাদেশ।</p>
          <div className="h-1 w-20 bg-[#ff4da6] mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#0f0f14] p-6 rounded-2xl border border-white/5">
            <p className="text-gray-500 text-sm mb-1 uppercase tracking-wider font-bold">Total Revenue</p>
            <h3 className="text-3xl font-bold text-emerald-500">{formatCurrency(totalRevenue)}</h3>
          </div>
          <div className="bg-[#0f0f14] p-6 rounded-2xl border border-white/5">
            <p className="text-gray-500 text-sm mb-1 uppercase tracking-wider font-bold">Total Expense</p>
            <h3 className="text-3xl font-bold text-red-500">{formatCurrency(totalExpense)}</h3>
          </div>
          <div className="bg-[#0f0f14] p-6 rounded-2xl border border-white/5">
            <p className="text-gray-500 text-sm mb-1 uppercase tracking-wider font-bold">Net Profit</p>
            <h3 className={cn("text-3xl font-bold", totalProfit >= 0 ? "text-[#ff4da6]" : "text-red-500")}>
              {formatCurrency(totalProfit)}
            </h3>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-lg font-bold border-b border-white/5 pb-2">Breakdown by Event</h4>
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-500 text-xs uppercase tracking-wider">
                <th className="py-4 font-bold">Event Details</th>
                <th className="py-4 font-bold">Seats</th>
                <th className="py-4 font-bold">Revenue</th>
                <th className="py-4 font-bold">Expense</th>
                <th className="py-4 font-bold text-right">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {reportData.map((data) => (
                <tr key={data.id}>
                  <td className="py-4">
                    <p className="font-bold">{data.name}</p>
                    <p className="text-xs text-gray-500">{formatDate(data.departureDate)}</p>
                  </td>
                  <td className="py-4 text-sm">
                    <span className="font-bold">{data.seatsBooked}</span> / {data.totalSeats}
                  </td>
                  <td className="py-4 text-sm text-emerald-500 font-bold">{formatCurrency(data.revenue)}</td>
                  <td className="py-4 text-sm text-red-500 font-bold">{formatCurrency(data.expense)}</td>
                  <td className="py-4 text-right">
                    <span className={cn(
                      "px-2 py-1 rounded-lg text-xs font-bold",
                      data.profit >= 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                    )}>
                      {formatCurrency(data.profit)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pt-10 border-t border-white/5 flex justify-between text-xs text-gray-500">
          <p>Generated on: {new Date().toLocaleString()}</p>
          <p>Trip Up Cumilla - Travel Agency Management System</p>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
