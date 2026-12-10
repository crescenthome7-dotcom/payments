import { createContext, useContext, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

function useAuth() {
  return useContext(AuthContext);
}

function LoginPage() {
  const { token, setToken } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (token) {
    return <Navigate to="/payment" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Enter both a username and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to log in.");
        return;
      }

      setToken(result.token);
      navigate("/payment");
    } catch {
      setError("Unable to reach the demo server. Check that it is running.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="card login-card" aria-labelledby="login-title">
        <p className="eyebrow">QUALITY ENGINEERING DEMO</p>
        <h1 id="login-title">Welcome back</h1>
        <p className="intro">Sign in to continue to the sample payment.</p>

        <form noValidate onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            autoComplete="username"
            id="username"
            name="username"
            onChange={(event) => setUsername(event.target.value)}
            required
            value={username}
          />

          <label htmlFor="password">Password</label>
          <input
            autoComplete="current-password"
            id="password"
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />

          {error && (
            <p className="form-message error" role="alert">
              {error}
            </p>
          )}

          <button className="primary-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="demo-hint">
          Demo login: <code>demo_user</code> / <code>Password123!</code>
        </p>
        <p className="safety-note">
          This is a local demonstration app. Do not use a real password.
        </p>
      </section>
    </main>
  );
}

function luhnCheck(value) {
  let sum = 0;
  let doubleDigit = false;

  for (let index = value.length - 1; index >= 0; index -= 1) {
    let digit = Number(value[index]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }

  return sum % 10 === 0;
}

function validatePayment({ cardholder, cardNumber, expiry, cvv }) {
  const errors = {};
  const digits = cardNumber.replace(/\s/g, "");

  if (!cardholder.trim()) {
    errors.cardholder = "Enter the name on the card.";
  }
  if (!/^\d{16}$/.test(digits)) {
    errors.cardNumber = "Enter a 16-digit card number.";
  } else if (!luhnCheck(digits)) {
    errors.cardNumber = "Enter a valid card number.";
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
    errors.expiry = "Enter expiry as MM/YY.";
  } else {
    const [monthText, yearText] = expiry.split("/");
    const expiryYear = 2000 + Number(yearText);
    const expiryMonth = Number(monthText);
    const now = new Date();
    if (
      expiryYear < now.getFullYear() ||
      (expiryYear === now.getFullYear() && expiryMonth < now.getMonth() + 1)
    ) {
      errors.expiry = "Card expiry must be in the future.";
    }
  }
  if (!/^\d{3}$/.test(cvv)) {
    errors.cvv = "Enter a 3-digit security code.";
  }

  return errors;
}

function PaymentPage() {
  const { token, setToken } = useAuth();
  const navigate = useNavigate();
  const [cardholder, setCardholder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setReceipt("");

    const validationErrors = validatePayment({
      cardholder,
      cardNumber,
      expiry,
      cvv,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/mock-payment", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amountCents: 2500 }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to complete the demo payment.");
        return;
      }

      setReceipt(result.transactionId);
    } catch {
      setError("Unable to reach the demo server. Check that it is running.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleLogout() {
    setToken(null);
    navigate("/login");
  }

  return (
    <main className="page-shell">
      <section className="card payment-card" aria-labelledby="payment-title">
        <div className="topline">
          <p className="eyebrow">SECURE CHECKOUT DEMO</p>
          <button className="text-button" onClick={handleLogout} type="button">
            Sign out
          </button>
        </div>
        <h1 id="payment-title">Payment details</h1>
        <p className="intro">Complete the form to simulate a $25.00 payment.</p>

        <div className="mock-warning" role="note">
          Mock payment only. Never enter real card details. Card fields are
          validated in your browser and are not sent to the server.
        </div>

        {receipt ? (
          <div className="success-panel" role="status">
            <h2>Payment simulated</h2>
            <p>Your demo payment was approved.</p>
            <p>
              Reference: <code>{receipt}</code>
            </p>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit}>
            <label htmlFor="cardholder">Name on card</label>
            <input
              autoComplete="cc-name"
              id="cardholder"
              name="cardholder"
              onChange={(event) => setCardholder(event.target.value)}
              aria-describedby={errors.cardholder ? "cardholder-error" : undefined}
              value={cardholder}
            />
            {errors.cardholder && (
              <p className="field-error" id="cardholder-error">
                {errors.cardholder}
              </p>
            )}

            <label htmlFor="card-number">Card number</label>
            <input
              autoComplete="cc-number"
              id="card-number"
              inputMode="numeric"
              maxLength={19}
              name="cardNumber"
              onChange={(event) => setCardNumber(event.target.value)}
              aria-describedby={errors.cardNumber ? "card-number-error" : undefined}
              placeholder="4242 4242 4242 4242"
              value={cardNumber}
            />
            {errors.cardNumber && (
              <p className="field-error" id="card-number-error">
                {errors.cardNumber}
              </p>
            )}

            <div className="field-row">
              <div>
                <label htmlFor="expiry">Expiry date</label>
                <input
                  autoComplete="cc-exp"
                  id="expiry"
                  inputMode="numeric"
                  maxLength={5}
                  name="expiry"
                  onChange={(event) => setExpiry(event.target.value)}
                  aria-describedby={errors.expiry ? "expiry-error" : undefined}
                  placeholder="MM/YY"
                  value={expiry}
                />
                {errors.expiry && (
                  <p className="field-error" id="expiry-error">
                    {errors.expiry}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="cvv">Security code</label>
                <input
                  autoComplete="cc-csc"
                  id="cvv"
                  inputMode="numeric"
                  maxLength={3}
                  name="cvv"
                  onChange={(event) => setCvv(event.target.value)}
                  aria-describedby={errors.cvv ? "cvv-error" : undefined}
                  placeholder="123"
                  type="password"
                  value={cvv}
                />
                {errors.cvv && (
                  <p className="field-error" id="cvv-error">
                    {errors.cvv}
                  </p>
                )}
              </div>
            </div>

            {error && (
              <p className="form-message error" role="alert">
                {error}
              </p>
            )}

            <button
              className="primary-button"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Processing..." : "Pay $25.00"}
            </button>
          </form>
        )}

        <p className="safety-note">
          Demo test card: <code>4242 4242 4242 4242</code>, any future month/year,
          CVV <code>123</code>.
        </p>
      </section>
    </main>
  );
}

export default function App() {
  const [token, setToken] = useState(null);

  return (
    <AuthContext.Provider value={{ token, setToken }}>
      <Routes>
        <Route element={<Navigate replace to="/login" />} path="/" />
        <Route element={<LoginPage />} path="/login" />
        <Route element={<PaymentPage />} path="/payment" />
        <Route element={<Navigate replace to="/login" />} path="*" />
      </Routes>
    </AuthContext.Provider>
  );
}
