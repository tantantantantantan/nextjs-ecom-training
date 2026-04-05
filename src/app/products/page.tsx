import Link from "next/link";

async function getProducts(page = 1, q = "") {
  const params = new URLSearchParams({ page: String(page), pageSize: "12" });
  if (q) params.set("q", q);
  const res = await fetch(`${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/api/products?${params}`, {
    cache: "no-store",
  });
  if (!res.ok) return { data: [], meta: { total: 0, page: 1, pageSize: 12, totalPages: 1 } };
  return res.json();
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page ?? 1);
  const q = sp.q ?? "";
  const { data: products, meta } = await getProducts(page, q);

  return (
    <div>
      <nav>
        <Link href="/">🛒 E-Commerce Training</Link>
        <Link href="/products">Products</Link>
        <Link href="/cart">Cart</Link>
        <Link href="/login">Login</Link>
      </nav>
      <div className="container">
        <h1>Products</h1>
        <form method="get" style={{ marginTop: "1rem", display: "flex", gap: "0.5rem" }}>
          <input
            name="q"
            defaultValue={q}
            placeholder="Search products..."
            style={{ maxWidth: 300, marginBottom: 0 }}
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
        <div className="grid">
          {products.map((p: { id: string; name: string; price: number; stock: number; description?: string }) => (
            <div className="card" key={p.id}>
              <h3>{p.name}</h3>
              <p style={{ color: "#6b7280", fontSize: "0.875rem", marginTop: "0.25rem" }}>
                {p.description ?? ""}
              </p>
              <p style={{ fontWeight: "bold", marginTop: "0.5rem" }}>
                ${(p.price / 100).toFixed(2)}
              </p>
              <p style={{ color: p.stock > 0 ? "#16a34a" : "#dc2626", fontSize: "0.875rem" }}>
                {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
              </p>
              <Link
                href={`/products/${p.id}`}
                className="btn btn-primary"
                style={{ marginTop: "0.75rem", display: "inline-block" }}
                data-testid={`product-link-${p.id}`}
              >
                View Details
              </Link>
            </div>
          ))}
        </div>
        {meta && (
          <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.5rem" }}>
            {page > 1 && (
              <Link href={`/products?page=${page - 1}&q=${q}`} className="btn btn-secondary">
                ← Previous
              </Link>
            )}
            <span style={{ padding: "0.5rem" }}>
              Page {meta.page} of {meta.totalPages}
            </span>
            {page < meta.totalPages && (
              <Link href={`/products?page=${page + 1}&q=${q}`} className="btn btn-secondary">
                Next →
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
