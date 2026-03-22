import React, { useState } from 'react';
import { useExpenseStore } from '../store/useExpenseStore';
import { useEventStore } from '../store/useEventStore';
import { motion } from 'motion/react';
import { Search, Receipt, Calendar, Trash2, Tag, Filter, Download } from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import jsPDF from 'jspdf';
import domtoimage from 'dom-to-image-more';

export default function Expenses() {
  const { expenses, deleteExpense } = useExpenseStore();
  const { events } = useEventStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEvent, setSelectedEvent] = useState('all');
  const [isExporting, setIsExporting] = useState(false);

  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = exp.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEvent = selectedEvent === 'all' || exp.eventId === selectedEvent;
    return matchesSearch && matchesEvent;
  });

  const totalAmount = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const exportPDF = async () => {
    const element = document.getElementById('pdf-report-container');
    if (!element) return;

    setIsExporting(true);
    element.style.display = 'block';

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
      const imgProps = pdf.getImageProperties(dataUrl);
      const h = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, h);
      pdf.save(`Expense-Statement-${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error('PDF Export failed:', error);
      alert('PDF Export failed. Please try again.');
    } finally {
      element.style.display = 'none';
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hidden element for PDF Export */}
      <div id="pdf-report-container" style={{ display: 'none', width: '210mm', minHeight: '297mm', backgroundColor: 'white', color: 'black', position: 'relative' }}>
        {/* Header Section */}
        <div style={{ padding: '60px 40px 20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#0f172a', margin: 0, letterSpacing: '-0.04em' }}>Trip Up Cumilla</h1>
            <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 0 0', fontWeight: '500' }}>Your One and Only Trusted Travel Partner</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '12px', color: '#64748b', margin: 0, fontWeight: 'bold' }}>{new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div style={{ padding: '20px 40px' }}>
          {/* Section: Financial Summary */}
          <div style={{ marginBottom: '40px' }}>
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Financial Summary</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '30px' }}>
              <div>
                <p style={{ fontSize: '11px', color: '#64748b', margin: 0, textTransform: 'uppercase', fontWeight: '600' }}>Total Expenditure</p>
                <p style={{ fontSize: '24px', color: '#ef4444', margin: '4px 0 0 0', fontWeight: 'bold' }}>{formatCurrency(totalAmount)}</p>
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#64748b', margin: 0, textTransform: 'uppercase', fontWeight: '600' }}>Total Items</p>
                <p style={{ fontSize: '24px', color: '#1e293b', margin: '4px 0 0 0', fontWeight: 'bold' }}>{filteredExpenses.length}</p>
              </div>
            </div>
          </div>

          {/* Section: Expense Details */}
          <div style={{ marginTop: '20px' }}>
            <div style={{ padding: '0 0 15px 0', marginBottom: '10px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Expense Details</h2>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9' }}>
                  <th style={{ textAlign: 'left', padding: '12px 24px', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', borderBottom: '1px solid #e2e8f0' }}>Expense Title</th>
                  <th style={{ textAlign: 'left', padding: '12px 24px', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', borderBottom: '1px solid #e2e8f0' }}>Event / Category</th>
                  <th style={{ textAlign: 'left', padding: '12px 24px', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', borderBottom: '1px solid #e2e8f0' }}>Date</th>
                  <th style={{ textAlign: 'right', padding: '12px 24px', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', borderBottom: '1px solid #e2e8f0' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((exp, idx) => {
                  const event = events.find(e => e.id === exp.eventId);
                  return (
                    <tr key={exp.id} style={{ backgroundColor: idx % 2 === 0 ? 'white' : '#f8fafc' }}>
                      <td style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 'bold', color: '#1e293b', borderBottom: '1px solid #f1f5f9' }}>
                        <div>{exp.title.toUpperCase()}</div>
                        <div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px', fontWeight: '500' }}>{exp.notes || 'No additional notes'}</div>
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: '13px', color: '#2563eb', fontWeight: 'bold', borderBottom: '1px solid #f1f5f9' }}>
                        {event?.name.toUpperCase() || 'GENERAL'}
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: '13px', color: '#475569', borderBottom: '1px solid #f1f5f9' }}>
                        {formatDate(exp.date)}
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: '13px', textAlign: 'right', fontWeight: 'bold', color: '#ef4444', borderBottom: '1px solid #f1f5f9' }}>
                        {formatCurrency(exp.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Section */}
        <div style={{ position: 'absolute', bottom: 0, width: '100%', padding: '20px 40px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc' }}>
          <p style={{ fontSize: '10px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>Trip Up Cumilla - Professional Travel Management System</p>
          <p style={{ fontSize: '10px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>Page 1 of 1</p>
        </div>
      </div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Expenses</h1>
          <p className="text-gray-500">Track all your business and event expenses.</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={exportPDF}
            disabled={isExporting}
            className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all border border-white/5 disabled:opacity-50"
          >
            {isExporting ? <Download className="w-4 h-4 animate-bounce" /> : <Download className="w-4 h-4" />}
            Export PDF
          </button>
          <div className="bg-[#1a1a24] p-6 rounded-2xl border border-white/5 min-w-[200px]">
            <p className="text-gray-500 text-sm mb-1">Total Filtered Expense</p>
            <h2 className="text-2xl font-bold text-red-500">{formatCurrency(totalAmount)}</h2>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 flex items-center gap-4 bg-[#1a1a24] px-4 py-3 rounded-2xl border border-white/5">
          <Search className="w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none outline-none text-sm w-full placeholder:text-gray-500"
          />
        </div>
        <div className="flex items-center gap-4 bg-[#1a1a24] px-4 py-3 rounded-2xl border border-white/5 min-w-[240px]">
          <Filter className="w-5 h-5 text-gray-500" />
          <select
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
            className="bg-transparent border-none outline-none text-sm w-full text-white cursor-pointer"
          >
            <option value="all" className="bg-[#1a1a24]">All Events</option>
            {events.map(e => (
              <option key={e.id} value={e.id} className="bg-[#1a1a24]">{e.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div id="expenses-table" className="bg-[#1a1a24] rounded-3xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#0f0f14] text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-8 py-5 font-bold">Expense Details</th>
                <th className="px-8 py-5 font-bold">Event</th>
                <th className="px-8 py-5 font-bold">Date</th>
                <th className="px-8 py-5 font-bold">Amount</th>
                <th className="px-8 py-5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredExpenses.map((exp) => {
                const event = events.find(e => e.id === exp.eventId);
                return (
                  <motion.tr 
                    key={exp.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-white/5 transition-colors group"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                          <Receipt className="w-5 h-5 text-red-500" />
                        </div>
                        <div>
                          <p className="font-bold">{exp.title}</p>
                          <p className="text-xs text-gray-500">{exp.notes || 'No notes'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Tag className="w-3 h-3 text-[#ff4da6]" />
                        {event?.name || 'General'}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm text-gray-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        {formatDate(exp.date)}
                      </div>
                    </td>
                    <td className="px-8 py-5 font-bold text-red-500">{formatCurrency(exp.amount)}</td>
                    <td className="px-8 py-5 text-right">
                      <button 
                        onClick={() => deleteExpense(exp.id)}
                        className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-gray-500">
                    No expenses found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
