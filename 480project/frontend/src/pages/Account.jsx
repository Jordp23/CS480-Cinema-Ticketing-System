import { useEffect, useState } from "react";
import {
  getClientPayments,
  addCreditPayment,
  addDebitPayment,
  deletePayment,
  updatePayment,
  getRewards,
} from "../api";

function Account() {
  const [payments, setPayments] = useState([]);
  const [cardType, setCardType] = useState("debit");
  const [cardNumber, setCardNumber] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [message, setMessage] = useState("");
  const [rewardsInfo, setRewardsInfo] = useState(null);

  const [editingPaymentId, setEditingPaymentId] = useState(null);
  const [editCardNumber, setEditCardNumber] = useState("");
  const [editBillingAddress, setEditBillingAddress] = useState("");

  const email = localStorage.getItem("loggedInEmail");
  const name = localStorage.getItem("loggedInName");
  const role = localStorage.getItem("loggedInRole");

  useEffect(() => {
    loadPayments();
    loadRewards();
  }, []);

  //this getsf the payment methods for whoever is logged in
  function loadPayments() {
    if (!email || role !== "client") {
      setMessage("You need to be logged in as a client to view payment methods.");
      return;
    }

    getClientPayments(email)
      .then((data) => {
        if (data.error) {
          setMessage(data.error);
        } else {
          setPayments(data);
        }
      })
      .catch(() => setMessage("Could not load payment methods."));
  }

  //this loads rewards progress for whoever is logged in
  function loadRewards() {
    if (!email || role !== "client") {
      return;
    }

    getRewards(email)
      .then((data) => {
        if (!data.error) {
          setRewardsInfo(data);
        }
      })
      .catch(() => console.log("Could not load rewards."));
  }

  //adding either a debit or credit card
  function handleAddPayment(e) {
    e.preventDefault();

    const cleanCardNumber = cardNumber.replace(/\D/g, "");

    if (!cleanCardNumber) {
      setMessage("Card number is required.");
      return;
    }

    if (cleanCardNumber.length !== 16) {
      setMessage("Card number must be 16 digits.");
      return;
    }

    if (cardType === "credit" && !billingAddress) {
      setMessage("Billing address is required for credit cards.");
      return;
    }

    const request =
      cardType === "credit"
        ? addCreditPayment(email, {
            card_number: cleanCardNumber,
            billing_address: billingAddress,
          })
        : addDebitPayment(email, {
            card_number: cleanCardNumber,
          });

    request
      .then((data) => {
        if (data.error) {
          setMessage(data.error);
        } else {
          setMessage("Payment method added!");
          setCardNumber("");
          setBillingAddress("");
          loadPayments();
        }
      })
      .catch(() => setMessage("Could not add payment method."));
  }

  //deletes pm
  function handleDeletePayment(paymentId) {
    deletePayment(paymentId, email)
      .then((data) => {
        if (data.error) {
          setMessage(data.error);
        } else {
          setMessage("Payment method deleted.");
          loadPayments();
        }
      })
      .catch(() => setMessage("Could not delete payment method."));
  }

  //starts editing a saved payment method
  function handleStartEdit(payment) {
    const onlyNums = (payment.card_number || "").replace(/\D/g, "");
    const formatted = onlyNums.replace(/(.{4})/g, "$1-").replace(/-$/, "");

    setEditingPaymentId(payment.payment_id);
    setEditCardNumber(formatted);
    setEditBillingAddress(payment.billing_address || "");
    setMessage("");
  }

  //updates pm
  function handleUpdatePayment(payment) {
    const cleanCardNumber = editCardNumber.replace(/\D/g, "");

    if (!cleanCardNumber) {
      setMessage("Card number is required.");
      return;
    }

    if (cleanCardNumber.length !== 16) {
      setMessage("Card number must be 16 digits.");
      return;
    }

    if (payment.type === "credit" && !editBillingAddress) {
      setMessage("Billing address is required for credit cards.");
      return;
    }

    updatePayment(payment.payment_id, email, {
      type: payment.type,
      card_number: cleanCardNumber,
      billing_address: editBillingAddress,
    })
      .then((data) => {
        if (data.error) {
          setMessage(data.error);
        } else {
          setMessage("Payment method updated.");
          setEditingPaymentId(null);
          setEditCardNumber("");
          setEditBillingAddress("");
          loadPayments();
        }
      })
      .catch(() => setMessage("Could not update payment method."));
  }

  return (
    <div className="page">
      <section className="page-header">
        <h1>My Account</h1>
        <p>Manage your saved payment methods, {name || "bestie"}.</p>
      </section>

      <section className="rewards-mini-card">
  <h2>Rewards</h2>

  {rewardsInfo && rewardsInfo.rewards_program ? (
    <>
      <p>{rewardsInfo.progress}/10 toward your next free ticket</p>
      <p>Free tickets available: {rewardsInfo.free_tickets}</p>
    </>
  ) : (
    <p>You are not enrolled in BlueMuse Rewards yet.</p>
  )}
</section>

      <section className="login-grid">
        <form className="form-card" onSubmit={handleAddPayment}>
          <h2>Add Payment Method</h2>
          <p className="form-note">
            Credit cards need a billing address. Debit cards only need the card number.
          </p>

          <label>Card Type</label>
          <select
            value={cardType}
            onChange={(e) => {
              setCardType(e.target.value);
              setMessage("");
            }}
          >
            <option value="debit">Debit Card</option>
            <option value="credit">Credit Card</option>
          </select>

          <label>Card Number</label>
          {/* this is just to make sure its the right length and its only numerical via regex */}
          <input
            type="text"
            placeholder="0000-0000-0000-0000"
            value={cardNumber}
            maxLength="19"
            onChange={(e) => {
              const onlyNums = e.target.value.replace(/\D/g, "");
              const limited = onlyNums.slice(0, 16);
              const formatted = limited.replace(/(.{4})/g, "$1-").replace(/-$/, "");
              setCardNumber(formatted);
            }}
            required
          />

          {cardType === "credit" && (
            <>
              <label>Billing Address</label>
              <input
                type="text"
                placeholder="Enter billing address"
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
                required
              />
            </>
          )}

          <button type="submit">Add Payment</button>

          {message && <p className="form-message">{message}</p>}
        </form>

        <section className="form-card">
          <h2>Saved Payment Methods</h2>
          <p className="form-note">These are the cards connected to your account.</p>

          {payments.length === 0 ? (
            <p className="form-note">No payment methods saved yet.</p>
          ) : (
            payments.map((payment) => (
              <div key={payment.payment_id}>
                <p>
                  <strong>{payment.type === "credit" ? "Credit Card" : "Debit Card"}</strong>
                </p>

                {editingPaymentId === payment.payment_id ? (
                  <>
                    <label>Card Number</label>
                    <input
                      type="text"
                      value={editCardNumber}
                      maxLength="19"
                      onChange={(e) => {
                        const onlyNums = e.target.value.replace(/\D/g, "");
                        const limited = onlyNums.slice(0, 16);
                        const formatted = limited.replace(/(.{4})/g, "$1-").replace(/-$/, "");
                        setEditCardNumber(formatted);
                      }}
                    />

                    {payment.type === "credit" && (
                      <>
                        <label>Billing Address</label>
                        <input
                          type="text"
                          value={editBillingAddress}
                          onChange={(e) => setEditBillingAddress(e.target.value)}
                        />
                      </>
                    )}

                    <div className="payment-actions">
                      <button type="button" onClick={() => handleUpdatePayment(payment)}>
                        Save
                      </button>

                      <button type="button" onClick={() => setEditingPaymentId(null)}>
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p>Card Number: {payment.card_number}</p>

                    {payment.type === "credit" && (
                      <p>Billing Address: {payment.billing_address}</p>
                    )}

                    <div className="payment-actions">
                      <button type="button" onClick={() => handleStartEdit(payment)}>
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePayment(payment.payment_id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </section>
      </section>
    </div>
  );
}

export default Account;