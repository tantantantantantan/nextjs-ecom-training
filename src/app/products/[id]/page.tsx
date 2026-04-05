import Link from "next/link";
import { AddToCartForm } from "./AddToCartForm";

async function getProduct(id: string) {
  const res = await fetch(`${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/api/products/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.data;
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return (
      <div>
        <nav>
          <Link href="/">🛒 E-Commerce Training</Link>
          <Link href="/products">Products</Link>
        </nav>
        <div className="container">
          <p>Product not found. <Link href="/products">Back to products</Link></p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <nav>
        <Link href="/">🛒 E-Commerce Training</Link>
        <Link href="/products">Products</Link>
        <Link href="/cart">Cart</Link>
        <Link href="/login">Login</Link>
      </nav>
      <div className="container">
        <Link href="/products">← Back to products</Link>
        <div className="card" style={{ maxWidth: 500, marginTop: "1.5rem" }}>
          <h1>{product.name}</h1>
          {product.description && (
            <p style={{ color: "#6b7280", marginTop: "0.5rem" }}>{product.description}</p>
          )}
          <p style={{ fontSize: "1.5rem", fontWeight: "bold", marginTop: "1rem" }}>
            ${(product.price / 100).toFixed(2)}
          </p>
          <p style={{ color: product.stock > 0 ? "#16a34a" : "#dc2626" }}>
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </p>
          {product.stock > 0 && <AddToCartForm productId={product.id} />}
        </div>
      </div>
    </div>
  );
}
