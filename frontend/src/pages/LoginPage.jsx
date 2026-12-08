
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../services/api";

function LoginPage() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (mode === "register") {
        await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, password, phone }),
        });
        setSuccess("Registration complete. You can now sign in.");
        setMode("login");
        setName("");
        setPhone("");
        return;
      }

      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      login(data.user, data.token);

      if (data.user.role === "doctor") {
        navigate("/doctor");
      } else {
        navigate("/book");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-intro">
        <span className="eyebrow light">Care made simple</span>
        <h1>Appointments that fit your day.</h1>
        <p>Find an available doctor, choose a time, and manage every visit in one place.</p>
        <div className="intro-points">
          <span>Easy booking</span>
          <span>Video or in-person</span>
          <span>Secure access</span>
        </div>
      </section>
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-tabs" role="tablist" aria-label="Account actions">
          <button
            className={mode === "login" ? "tab active" : "tab"}
            type="button"
            onClick={() => { setMode("login"); setError(""); }}
          >
            Sign in
          </button>
          <button
            className={mode === "register" ? "tab active" : "tab"}
            type="button"
            onClick={() => { setMode("register"); setError(""); }}
          >
            Register
          </button>
        </div>
        <h2 id="auth-title">{mode === "login" ? "Welcome back" : "Create your patient account"}</h2>
        <p className="muted">{mode === "login" ? "Sign in to manage your appointments." : "Registration creates a patient account."}</p>

        {error && <p className="error" role="alert">{error}</p>}
        {success && <p className="success" role="status">{success}</p>}

        <form onSubmit={handleSubmit}>
        {mode === "register" && (
          <>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </>
        )}

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {mode === "register" && (
          <>
            <label htmlFor="phone">Phone number</label>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              placeholder="10-digit phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              required
            />
          </>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
        </button>
        </form>
      </section>
    </main>
  );
}

export default LoginPage;
