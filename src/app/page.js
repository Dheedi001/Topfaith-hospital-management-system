'use client';
import Logo from "./Logo.svg";
import style from "./style.module.css";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home(){

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  // Fetch login data from API and validate
  const handleLogin = async (e) =>{
    e.preventDefault();

    try {
      const res = await fetch('/api/logins');
      if (!res.ok) {
        setError("Login service unavailable");
        return;
      }
      const logins = await res.json();
      const user = logins.find(
        (u) => u.username === username && u.password === password
      );
      if (user) {
        console.log('User found:', user);
        // Log login event
        try {
          await fetch('/api/login-logs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: user.username,
              datetime: new Date().toISOString()
            })
          });
        } catch (logErr) {
          // Optionally handle logging error (do not block login)
        }
        if (user.role === "admin") {
          console.log('Redirecting to /Admin');
          router.push('/Admin');
        } else if (user.role === "doctor") {
          console.log('Redirecting to /Doctor');
          router.push('/Doctor');
        } else {
          setError("Unknown role");
        }
      } else {
        setError("Invalid Credentials");
      }
    } catch (err) {
      setError("Login service unavailable");
    }
  }

  return(
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      fontFamily: "Segoe UI, Arial, sans-serif"
    }}>
      <div style={{
        background: "#fff",
        borderRadius: "18px",
        boxShadow: "0 6px 32px rgba(0,0,0,0.10)",
        padding: "48px 36px 36px 36px",
        minWidth: "340px",
        maxWidth: "90vw",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
      }}>
        <div style={{marginBottom: "18px"}}>
          <img src={Logo.src} alt="Hospital Logo" style={{height: "60px"}} />
        </div>
        <div style={{
          fontWeight: 700,
          fontSize: "1.5rem",
          letterSpacing: "1px",
          color: "#1a237e",
          marginBottom: "12px",
          textAlign: "center"
        }}>
          HOSPITAL MANAGEMENT SYSTEM
        </div>
        <form style={{width: "100%"}} onSubmit={handleLogin} autoComplete="off">
          <div style={{marginBottom: "18px"}}>
            <input
              type="text"
              placeholder="Username"
              id="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "6px",
                border: "1px solid #bdbdbd",
                fontSize: "1rem",
                outline: "none",
                transition: "border 0.2s",
                marginBottom: "6px"
              }}
              autoFocus
            />
          </div>
          <div style={{marginBottom: "8px"}}>
            <input
              type="password"
              placeholder="Password"
              id="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleLogin(e);
              }}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "6px",
                border: "1px solid #bdbdbd",
                fontSize: "1rem",
                outline: "none",
                transition: "border 0.2s"
              }}
            />
          </div>
          {error &&  (
            <div style={{color: "#d32f2f", fontSize: "0.97rem", marginBottom: "12px", textAlign: "center"}}>
              {error}
            </div>
          )}
          <div style={{marginTop: "10px"}}>
            <button
              type="submit"
              style={{
                width: "100%",
                padding: "12px",
                background: "linear-gradient(90deg, #1976d2 0%, #1565c0 100%)",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                fontWeight: 600,
                fontSize: "1rem",
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(25, 118, 210, 0.08)",
                transition: "background 0.2s"
              }}
            >
              Login
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}