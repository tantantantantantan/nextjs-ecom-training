"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function AddToCartForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleAddToCart(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, qty }),
      });
      if (res.ok) {
        setMessage("Added to cart!");
        router.refresh();
      } else {
        const json = await res.json();
        setMessage(json.error?.message ?? "Failed to add to cart");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleAddToCart} style={{ marginTop: "1rem", display: "flex", gap: "0.5rem" }}>
      <input
        type="number"
        min={1}
        value={qty}
        onChange={(e) => setQty(Number(e.target.value))}
        style={{ width: 70, marginBottom: 0 }}
        data-testid="qty-input"
      />
      <button
        type="submit"
        disabled={loading}
        className="btn btn-primary"
        data-testid="add-to-cart-button"
      >
        {loading ? "Adding..." : "Add to Cart"}
      </button>
      {message && <span style={{ alignSelf: "center" }}>{message}</span>}
    </form>
  );
}
