import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import "../addExpense/expense.css";

const AddLoan = () => {
  const navigate = useNavigate();
  const today = new Date().toISOString().split("T")[0];
  const [loan, setLoan] = useState({
    person: "",
    amount: "",
    date: today,
    expectedReturnDate: today,
    purpose: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("token")) navigate("/UserLogin");
  }, [navigate]);

  const inputHandler = (event) => {
    const { name, value } = event.target;
    setLoan((current) => ({ ...current, [name]: value }));
  };

  const submitForm = async (event) => {
    event.preventDefault();
    if (!loan.person.trim() || !loan.amount || !loan.date || !loan.expectedReturnDate) {
      toast.error("Please fill in the required fields");
      return;
    }

    setLoading(true);
    try {
      await api.post("/loans", loan);
      toast.success("Loan recorded");
      navigate("/Loans");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to record loan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="expense-form-page">
      <div className="expense-card">
        <div className="drag-handle"></div>
        <div className="form-header">
          <h2 style={{ fontSize: "1.25rem", margin: 0 }}>Record Money Lent</h2>
          <Link to="/Loans" style={{ color: "var(--color-text-muted)" }} aria-label="Close">
            <i className="fa-solid fa-xmark fa-lg"></i>
          </Link>
        </div>

        <form onSubmit={submitForm}>
          <div className="amount-wrapper">
            <label className="form-label" htmlFor="loan-amount" style={{ marginBottom: "8px" }}>Amount lent</label>
            <div className="amount-input-container">
              <span className="currency-symbol">₹</span>
              <input
                id="loan-amount"
                type="number"
                name="amount"
                value={loan.amount}
                onChange={inputHandler}
                className="amount-input-giant"
                placeholder="0"
                min="0.01"
                step="0.01"
                required
              />
            </div>
          </div>

          <div className="form-body">
            <div className="input-group">
              <label className="form-label" htmlFor="loan-person">Person you lent to</label>
              <input
                id="loan-person"
                type="text"
                name="person"
                value={loan.person}
                onChange={inputHandler}
                placeholder="Name"
                autoComplete="off"
                required
              />
            </div>
            <div className="input-group">
              <label className="form-label" htmlFor="loan-purpose">Purpose</label>
              <input
                id="loan-purpose"
                type="text"
                name="purpose"
                value={loan.purpose}
                onChange={inputHandler}
                placeholder="Optional"
                autoComplete="off"
              />
            </div>
            <div className="loan-date-fields">
              <div className="input-group">
                <label className="form-label" htmlFor="loan-date">Date lent</label>
                <input id="loan-date" type="date" name="date" value={loan.date} onChange={inputHandler} required />
              </div>
              <div className="input-group">
                <label className="form-label" htmlFor="loan-return-date">Expected return date</label>
                <input
                  id="loan-return-date"
                  type="date"
                  name="expectedReturnDate"
                  value={loan.expectedReturnDate}
                  onChange={inputHandler}
                  required
                />
              </div>
            </div>
            <div className="input-group">
              <label className="form-label" htmlFor="loan-notes">Notes</label>
              <input
                id="loan-notes"
                type="text"
                name="notes"
                value={loan.notes}
                onChange={inputHandler}
                placeholder="Optional"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => navigate("/Loans")}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : "Save Loan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddLoan;
