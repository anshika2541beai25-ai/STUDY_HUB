import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import Modal from '../common/Modal';
import { NoLinkedChildNotice } from './LinkedChildCard';

/**
 * ParentFees Component
 * Displays fee summary (Total, Paid, Pending), payment history,
 * status badges, and downloadable/printable official fee receipts.
 */
function ParentFees() {
  const { linkedStudent } = useAuth();
  const { feeRecords } = useData();
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  if (!linkedStudent) {
    return <NoLinkedChildNotice />;
  }

  const student = {
    fullName: linkedStudent.fullName,
    universityRollNo: linkedStudent.studentId,
    program: linkedStudent.department,
    semester: linkedStudent.semester,
  };
  const totalFees = feeRecords.reduce((acc, f) => acc + f.totalAmount, 0);
  const totalPaid = feeRecords.reduce((acc, f) => acc + f.paidAmount, 0);
  const totalPending = totalFees - totalPaid;

  const formatINR = (amount) => `₹ ${amount.toLocaleString('en-IN')}`;

  const handleDownloadTextReceipt = (fee) => {
    const content = [
      'STUDYSPHERE UNIVERSITY INSTITUTE OF TECHNOLOGY',
      'OFFICIAL FEE PAYMENT RECEIPT',
      '--------------------------------------------------',
      `Receipt No: ${fee.receiptNumber}`,
      `Student Name: ${student.fullName}`,
      `Roll Number: ${student.universityRollNo}`,
      `Program: ${student.program} (${student.semester})`,
      `Fee Particular: ${fee.title}`,
      `Academic Term: ${fee.academicTerm}`,
      `Amount Paid: ${formatINR(fee.paidAmount)}`,
      `Payment Date: ${fee.paidAt}`,
      `Status: ${fee.status}`,
      '--------------------------------------------------',
      'Generated electronically via StudySphere Parent Portal.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Fee_Receipt_${fee.receiptNumber}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              💳 Fee Details &amp; Payment History
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
              University fee statement and downloadable receipts for <strong>{student.fullName}</strong> ({student.universityRollNo}).
            </p>
          </div>
          <span className="badge badge-ontrack">🔒 Verified Accounts Ledger</span>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="dashboard-grid">
        <div className="card" style={{ borderTop: '4px solid #2563eb' }}>
          <div className="stat-card-lbl">🏫 Total Assessed Fees</div>
          <div className="stat-card-val">{formatINR(totalFees)}</div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #16a34a' }}>
          <div className="stat-card-lbl">✅ Total Paid</div>
          <div className="stat-card-val">{formatINR(totalPaid)}</div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #dc2626' }}>
          <div className="stat-card-lbl">⏳ Pending Dues</div>
          <div className="stat-card-val">{formatINR(totalPending)}</div>
        </div>
      </div>

      {/* Fee Table */}
      <div className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>📜 Payment History &amp; Receipts</h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Fee Particular</th>
                <th>Academic Term</th>
                <th>Total Fee</th>
                <th>Paid</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Receipt</th>
              </tr>
            </thead>
            <tbody>
              {feeRecords.map((fee) => (
                <tr key={fee.id}>
                  <td><strong>{fee.title}</strong></td>
                  <td>{fee.academicTerm}</td>
                  <td>{formatINR(fee.totalAmount)}</td>
                  <td style={{ fontWeight: '600', color: '#16a34a' }}>{formatINR(fee.paidAmount)}</td>
                  <td>{fee.dueDate}</td>
                  <td>
                    <span className={`badge ${fee.status === 'Paid' ? 'badge-excellent' : 'badge-needs-support'}`}>
                      {fee.status}
                    </span>
                  </td>
                  <td>
                    {fee.receiptNumber ? (
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                          onClick={() => setSelectedReceipt(fee)}
                        >
                          🧾 View
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                          onClick={() => handleDownloadTextReceipt(fee)}
                        >
                          📥 Download
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Awaiting Payment</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fee Receipt Modal */}
      <Modal
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
        title={selectedReceipt ? `Official Fee Receipt: ${selectedReceipt.receiptNumber}` : 'Fee Receipt'}
        maxWidth="560px"
        footer={
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn-secondary" onClick={() => setSelectedReceipt(null)}>Close</button>
            {selectedReceipt && (
              <button type="button" className="btn-primary" style={{ width: 'auto' }} onClick={() => handleDownloadTextReceipt(selectedReceipt)}>
                📥 Download Receipt
              </button>
            )}
          </div>
        }
      >
        {selectedReceipt && (
          <div style={{ lineHeight: 1.7, fontSize: '0.94rem' }}>
            <div style={{ textAlign: 'center', borderBottom: '2px solid var(--primary-dark)', paddingBottom: '10px', marginBottom: '14px' }}>
              <strong style={{ fontSize: '1.1rem', color: 'var(--primary-dark)' }}>StudySphere University Institute</strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Accounts &amp; Finance Office</div>
            </div>
            <div><strong>Receipt Number:</strong> {selectedReceipt.receiptNumber}</div>
            <div><strong>Student:</strong> {student.fullName} ({student.universityRollNo})</div>
            <div><strong>Fee Particular:</strong> {selectedReceipt.title}</div>
            <div><strong>Academic Term:</strong> {selectedReceipt.academicTerm}</div>
            <div><strong>Amount Paid:</strong> {formatINR(selectedReceipt.paidAmount)}</div>
            <div><strong>Payment Date:</strong> {selectedReceipt.paidAt}</div>
            <div><strong>Status:</strong> <span className="badge badge-excellent">{selectedReceipt.status}</span></div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default ParentFees;
