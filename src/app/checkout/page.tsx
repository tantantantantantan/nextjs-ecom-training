"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: "",
    name: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          shippingAddress: {
            name: form.name,
            address: form.address,
            city: form.city,
            postalCode: form.postalCode,
            country: form.country,
          },
        }),
      });
      const json = await res.json();
      if (res.ok) {
        router.push(`/order-success?orderId=${json.data.orderId}`);
      } else {
        setError(json.error?.message ?? "Failed to place order");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <nav>
        <Link href="/">🛒 E-Commerce Training</Link>
        <Link href="/products">Products</Link>
        <Link href="/cart">Cart</Link>
        <Link href="/login">Login</Link>
      </nav>
      <div className="container" style={{ maxWidth: 520 }}>
        <h1>Checkout</h1>
        {error && <p style={{ color: "red", marginTop: "0.5rem" }} data-testid="checkout-error">{error}</p>}
        <form onSubmit={handleSubmit} style={{ marginTop: "1rem" }}>
          <label>Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} required data-testid="checkout-email" />
          <label>Full Name</label>
          <input type="text" name="name" value={form.name} onChange={handleChange} required data-testid="checkout-name" />
          <label>Address</label>
          <input type="text" name="address" value={form.address} onChange={handleChange} required data-testid="checkout-address" />
          <label>City</label>
          <input type="text" name="city" value={form.city} onChange={handleChange} required data-testid="checkout-city" />
          <label>Postal Code</label>
          <input type="text" name="postalCode" value={form.postalCode} onChange={handleChange} required data-testid="checkout-postal" />
          <label>Country</label>
          <input type="text" name="country" value={form.country} onChange={handleChange} required data-testid="checkout-country" />
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ marginTop: "0.5rem", width: "100%" }}
            data-testid="place-order-button"
          >
            {loading ? "Placing order..." : "Place Order"}
          </button>
        </form>
      </div>
    </div>
  );
}
