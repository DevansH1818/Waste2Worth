import React, { useState } from "react";
import bgImage from "./assets/loader-bg.jpg";
import axios from "axios";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [showLogin, setShowLogin] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer"
  });

  /* ================= SIGNUP ================= */
  const signup = async () => {
    try {
      await axios.post("http://localhost:5000/api/auth/register", form);
      alert("Signup successful! Now login.");
    } catch (err) {
      alert("User already exists");
    }
  };

  /* ================= LOGIN ================= */
  const login = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email: form.email,
          password: form.password
        }
      );

      setUser(res.data);
      fetchHistory(res.data.id);
    } catch (err) {
      alert("Invalid credentials");
    }
  };

  /* ================= FETCH HISTORY ================= */
  const fetchHistory = async (id) => {
    const res = await axios.get(`http://localhost:5000/history/${id}`);
    setHistory(res.data);
  };

  /* ================= LOAD PICKUPS ================= */
  const loadPickups = async () => {
    const res = await axios.get("http://localhost:5000/pickups");
    setPickups(res.data);
  };

  /* ================= UPLOAD ================= */
  const uploadFile = async () => {
    if (!file || !user) {
      alert("Select file first");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        `http://localhost:5000/upload/${user.id}`,
        formData
      );

      setResult(response.data);
      setLoading(false);
      fetchHistory(user.id);
    } catch (error) {
      setLoading(false);
      alert("Error analyzing image");
    }
  };

  /* ================= LANDING PAGE ================= */
  if (!user && !showLogin) {
    return (
      <div
        className="landing"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          minHeight: "100vh"
        }}
      >
        <div className="landing-hero">
          <h1>🌱 Waste2Worth</h1>
          <p>Turn Your Waste Into Worth</p>

          <button onClick={() => setShowLogin(true)}>
            Get Started
          </button>
        </div>

        <div className="landing-features">
          <div className="feature">
            <h3>AI Waste Detection</h3>
            <p>Upload waste images and detect waste instantly.</p>
          </div>

          <div className="feature">
            <h3>Earn Rewards</h3>
            <p>Recycle waste and earn points.</p>
          </div>

          <div className="feature">
            <h3>Vendor Pickup</h3>
            <p>Request pickup and vendors collect recyclable waste.</p>
          </div>
        </div>
      </div>
    );
  }

  /* ================= LOGIN ================= */
  if (!user && showLogin) {
    return (
      <div className="container">
        <div className="login-card">
          <h1>🌱 Waste2Worth</h1>
          <h2>Login / Signup</h2>

          <input
            placeholder="Name"
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <input
            placeholder="Email"
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <input
            type="password"
            placeholder="Password"
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />

          <select
            onChange={(e) =>
              setForm({ ...form, role: e.target.value })
            }
          >
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
          </select>

          <button onClick={signup}>Signup</button>
          <button onClick={login}>Login</button>
        </div>
      </div>
    );
  }

  /* ================= DASHBOARD ================= */
  return (
    <div className="dashboard">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>🌱 Waste2Worth</h2>

        <button>Dashboard</button>
        <button>Scan Waste</button>
        <button>Pickup Requests</button>
        <button>History</button>

        <button
          onClick={() => {
            setUser(null);
            setResult(null);
            setHistory([]);
          }}
        >
          Logout
        </button>
      </div>

      {/* Main */}
      <div className="main">
        <h2>Welcome, {user.name}</h2>

        <div className="stats">
          <div className="stat-card">
            <h3>Reward Points</h3>
            <h2>{user.points || 0}</h2>
          </div>

          <div className="stat-card">
            <h3>Total Scans</h3>
            <h2>{history.length}</h2>
          </div>
        </div>

        {/* Analyze */}
        <div className="card">
          <h3>Analyze Waste</h3>

          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
          />

          <button onClick={uploadFile}>
            Analyze Waste
          </button>

          {/* LOADER */}
          {loading && (
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100vh",
                background: "rgba(0,0,0,0.7)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                color: "white",
                fontSize: "2rem",
                zIndex: 9999
              }}
            >
              Analyzing Waste...
            </div>
          )}

          {result && (
            <div>
              <h3>Waste Type: {result.waste_type}</h3>
              <h3>Estimated Price: ₹{result.estimated_price}</h3>

              <button
                onClick={() =>
                  axios.post(
                    `http://localhost:5000/pickup/${user.id}`,
                    {
                      waste_type: result.waste_type,
                      price: result.estimated_price
                    }
                  )
                }
              >
                Request Pickup
              </button>
            </div>
          )}
        </div>

        {/* Vendor */}
        {user.role === "vendor" && (
          <div className="card">
            <h2>Pickup Requests</h2>

            <button onClick={loadPickups}>
              Load Requests
            </button>

            {pickups.map((p) => (
              <div key={p.id}>
                <p>Waste: {p.waste_type}</p>
                <p>Price: ₹{p.price}</p>

                <button
                  onClick={() =>
                    axios.post(
                      `http://localhost:5000/pickup/accept/${p.id}`
                    )
                  }
                >
                  Accept Pickup
                </button>
              </div>
            ))}
          </div>
        )}

        {/* History */}
        <div className="card">
          <h3>History</h3>

          {history.length === 0 && <p>No history yet</p>}

          {history.map((item) => (
            <div key={item.id}>
              {item.waste_type} - ₹{item.price}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
