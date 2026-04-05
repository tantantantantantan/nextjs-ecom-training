"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

interface CartItem {
  id: string;
  qty: number;
  unitPriceSnapshot: number;
  product: { id: string; name: string; price: number };
}

interface Cart {
  id: string;
  items: CartItem[];
  subtotal: number;
}

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchCart() {
    const res = await fetch("/api/cart");
    if (res.ok) {
      const json = await res.json();
      setCart(json.data);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchCart();
  }, []);

  async function handleRemove(productId: string) {
    await fetch(`/api/cart/items?productId=${productId}`, { method: "DELETE" });
    fetchCart();
  }

  async function handleUpdateQty(productId: string, qty: number) {
    await fetch("/api/cart/items", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, qty }),
    });
    fetchCart();
  }

  if (loading) return (
    <div>
      <nav>
        <Link href="/">🛒 E-Commerce Training</Link>
        <Link href="/products">Products</Link>
        <Link href="/cart">Cart</Link>
      </nav>
      <div className="container"><p>Loading cart...</p></div>
    </div>
  );

  return (
    <div>
      <nav>
        <Link href="/">🛒 E-Commerce Training</Link>
        <Link href="/products">Products</Link>
        <Link href="/cart">Cart</Link>
        <Link href="/login">Login</Link>
      </nav>
      <div className="container">
        <h1>Cart</h1>
        {!cart || cart.items.length === 0 ? (
          <p style={{ marginTop: "1rem" }}>
            Your cart is empty. <Link href="/products">Shop now →</Link>
          </p>
        ) : (
          <>
            <table style={{ marginTop: "1rem" }}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cart.items.map((item) => (
                  <tr key={item.id} data-testid={`cart-item-${item.product.id}`}>
                    <td>{item.product.name}</td>
                    <td>${(item.unitPriceSnapshot / 100).toFixed(2)}</td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        value={item.qty}
                        onChange={(e) => handleUpdateQty(item.product.id, Number(e.target.value))}
                        style={{ width: 60, marginBottom: 0 }}
                        data-testid={`qty-${item.product.id}`}
                      />
                    </td>
                    <td>${((item.qty * item.unitPriceSnapshot) / 100).toFixed(2)}</td>
                    <td>
                      <button
                        onClick={() => handleRemove(item.product.id)}
                        className="btn btn-danger"
                        style={{ padding: "0.25rem 0.75rem" }}
                        data-testid={`remove-${item.product.id}`}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: "1.5rem", textAlign: "right" }}>
              <p style={{ fontSize: "1.25rem", fontWeight: "bold" }}>
                Subtotal: ${(cart.subtotal / 100).toFixed(2)}
              </p>
              <Link href="/checkout" className="btn btn-primary" style={{ marginTop: "0.75rem", display: "inline-block" }} data-testid="checkout-link">
                Proceed to Checkout →
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
