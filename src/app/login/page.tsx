"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (result?.error) {
      setError("Invalid email or password");
    } else {
      router.push("/products");
    }
  }

  return (
    <div>
      <nav>
        <Link href="/">🛒 E-Commerce Training</Link>
        <Link href="/products">Products</Link>
        <Link href="/cart">Cart</Link>
      </nav>
      <div className="container" style={{ maxWidth: 400 }}>
        <h1>Login</h1>
        {error && <p style={{ color: "red", marginTop: "0.5rem" }}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ marginTop: "1rem" }}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            data-testid="email-input"
          />
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            data-testid="password-input"
          />
          <button type="submit" className="btn btn-primary" data-testid="login-button">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
