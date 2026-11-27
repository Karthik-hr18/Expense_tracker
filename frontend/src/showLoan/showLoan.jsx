import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import "../showExpense/showExpense.css";
import "./showLoan.css";

const currency = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;
const dateKey = (value) => new Date(value).toISOString().slice(0, 10);
const formatDate = (value) => {
  const [year, month, day] = dateKey(value).split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString();
};

const Loan = () => {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [repayments, setRepayments] = useState({});

  useEffect(() => {
    if (!localStorage.getItem("token")) navigate("/UserLogin");
  }, [navigate]);

  const fetchLoans = useCallback(async () => {
    try {
      const response = await api.get("/loans");
      setLoans(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load loans");
    }
  }, []);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  const filteredLoans = useMemo(() => loans
    .filter((loan) => `${loan.person} ${loan.purpose || ""}`.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => new Date(b.date) - new Date(a.date)), [loans, searchTerm]);

  const totalOwed = loans.reduce((total, loan) => total + loan.amount - loan.repaidAmount, 0);

  const recordRepayment = async (loan) => {
    const amount = Number(repayments[loan._id]);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a repayment amount greater than zero");
      return;
    }
    try {
      await api.post(`/loans/${loan._id}/repay`, { amount });
      setRepayments((current) => ({ ...current, [loan._id]: "" }));
      toast.success("Repayment recorded");
      await fetchLoans();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to record repayment");
    }
  };

  const deleteLoan = async (loan) => {
    if (!window.confirm(`Delete the loan record for ${loan.person}?`)) return;
    try {
      await api.delete(`/loans/${loan._id}`);
      toast.success("Loan deleted");
      await fetchLoans();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete loan");
    }
  };

  const renderRepaymentForm = (loan) => {
    const remaining = loan.amount - loan.repaidAmount;
    if (remaining <= 0) return <span className="loan-settled">Fully repaid</span>;
    return (
      <div className="loan-repayment">
        <input
          aria-label={`Repayment amount for ${loan.person}`}
          type="number"
          min="0.01"
          max={remaining}
          step="0.01"
          placeholder="Amount"
          value={repayments[loan._id] || ""}
          onChange={(event) => setRepayments((current) => ({ ...current, [loan._id]: event.target.value }))}
        />
        <button type="button" className="btn btn-success" onClick={() => recordRepayment(loan)}>Record</button>
      </div>
    );
  };

  const loanStatus = (loan) => {
    if (loan.repaidAmount >= loan.amount) return "Repaid";
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    return dateKey(loan.expectedReturnDate) < today ? "Overdue" : "Outstanding";
  };

  return (
    <div className="history-page loan-history">
      <div className="loan-page-heading">
        <div>
          <h1>Money Lent</h1>
          <p>Track who owes you and record repayments.</p>
        </div>
        <Link to="/AddLoan" className="btn btn-primary"><i className="fa-solid fa-plus"></i> Add Loan</Link>
      </div>

      <div className="loan-summary">
        <span>Still owed to you</span>
        <strong>{currency(totalOwed)}</strong>
      </div>

      <div className="history-header">
        <div className="search-container">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="text"
            placeholder="Search people or purpose..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
      </div>

      <p className="loan-count">Showing {filteredLoans.length} of {loans.length} loans</p>

      <div className="mobile-card-list">
        {filteredLoans.map((loan) => {
          const remaining = loan.amount - loan.repaidAmount;
          return (
            <article key={loan._id} className="loan-card">
              <div className="loan-card-heading">
                <div className="history-item-icon"><i className="fa-solid fa-hand-holding-dollar"></i></div>
                <div className="history-item-details">
                  <strong className="history-item-title">{loan.person}</strong>
                  <span className="loan-purpose">{loan.purpose || "Personal loan"}</span>
                </div>
                <span className={`loan-status ${loanStatus(loan).toLowerCase()}`}>{loanStatus(loan)}</span>
              </div>
              <div className="loan-card-data">
                <span>Lent <strong>{currency(loan.amount)}</strong></span>
                <span>Owed <strong>{currency(remaining)}</strong></span>
                <span>Due <strong>{formatDate(loan.expectedReturnDate)}</strong></span>
                <span>Date lent <strong>{formatDate(loan.date)}</strong></span>
              </div>
              {loan.notes && <p className="loan-notes">{loan.notes}</p>}
              <div className="loan-card-actions">
                {renderRepaymentForm(loan)}
                {loan.repaidAmount === 0 && (
                  <button type="button" className="btn btn-ghost loan-delete" onClick={() => deleteLoan(loan)} aria-label={`Delete loan for ${loan.person}`}>
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                )}
              </div>
            </article>
          );
        })}
        {filteredLoans.length === 0 && <div className="no-data">{loans.length ? "No matching loans" : "No loans recorded yet"}</div>}
      </div>

      <div className="desktop-table-view">
        <table>
          <thead>
            <tr><th>Person</th><th>Date lent</th><th>Return date</th><th>Lent</th><th>Still owed</th><th>Status</th><th>Repayment</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filteredLoans.map((loan) => (
              <tr key={loan._id}>
                <td><strong>{loan.person}</strong><br /><span className="loan-purpose">{loan.purpose || loan.notes || "Personal loan"}</span></td>
                <td>{formatDate(loan.date)}</td>
                <td>{formatDate(loan.expectedReturnDate)}</td>
                <td>{currency(loan.amount)}</td>
                <td>{currency(loan.amount - loan.repaidAmount)}</td>
                <td><span className={`loan-status ${loanStatus(loan).toLowerCase()}`}>{loanStatus(loan)}</span></td>
                <td>{renderRepaymentForm(loan)}</td>
                <td>
                  {loan.repaidAmount === 0 && (
                    <button type="button" className="btn btn-ghost loan-delete" onClick={() => deleteLoan(loan)} aria-label={`Delete loan for ${loan.person}`}>
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredLoans.length === 0 && <div className="no-data">{loans.length ? "No matching loans" : "No loans recorded yet"}</div>}
      </div>
    </div>
  );
};

export default Loan;
