"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  isActive: boolean;
}

export default function AdminProductsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", slug: "", description: "", price: "", stock: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session.user.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  async function fetchProducts() {
    const res = await fetch("/api/admin/products");
    if (res.ok) {
      const json = await res.json();
      setProducts(json.data);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (status === "authenticated" && session.user.role === "ADMIN") {
      fetchProducts();
    }
  }, [status, session]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        slug: form.slug,
        description: form.description || undefined,
        price: Number(form.price),
        stock: Number(form.stock),
      }),
    });
    if (res.ok) {
      setMessage("Product created!");
      setForm({ name: "", slug: "", description: "", price: "", stock: "" });
      fetchProducts();
    } else {
      const json = await res.json();
      setMessage(json.error?.message ?? "Failed to create product");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    fetchProducts();
  }

  if (status === "loading" || loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div>
      <nav>
        <Link href="/">🛒 E-Commerce Training</Link>
        <Link href="/products">Products</Link>
        <Link href="/admin/products">Admin</Link>
      </nav>
      <div className="container">
        <h1>Admin: Products</h1>
        <div className="card" style={{ maxWidth: 480, marginTop: "1.5rem" }}>
          <h2>Add Product</h2>
          {message && <p style={{ color: message.includes("!") ? "green" : "red", marginBottom: "0.5rem" }}>{message}</p>}
          <form onSubmit={handleCreate} style={{ marginTop: "0.75rem" }}>
            <label>Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required data-testid="admin-name" />
            <label>Slug</label>
            <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required data-testid="admin-slug" />
            <label>Description</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} data-testid="admin-description" />
            <label>Price (cents)</label>
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required data-testid="admin-price" />
            <label>Stock</label>
            <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required data-testid="admin-stock" />
            <button type="submit" className="btn btn-primary" data-testid="admin-create-button">Create</button>
          </form>
        </div>
        <h2 style={{ marginTop: "2rem" }}>Products</h2>
        <table style={{ marginTop: "0.75rem" }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} data-testid={`admin-product-${p.id}`}>
                <td>{p.name}</td>
                <td>{p.slug}</td>
                <td>${(p.price / 100).toFixed(2)}</td>
                <td>{p.stock}</td>
                <td>
                  <button onClick={() => handleDelete(p.id)} className="btn btn-danger" style={{ padding: "0.25rem 0.75rem" }}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
