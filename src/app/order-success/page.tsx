import Link from "next/link";

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  return (
    <div>
      <nav>
        <Link href="/">🛒 E-Commerce Training</Link>
        <Link href="/products">Products</Link>
      </nav>
      <div className="container" style={{ textAlign: "center", marginTop: "3rem" }}>
        <h1 data-testid="order-success-heading">🎉 Order Placed Successfully!</h1>
        {orderId && (
          <p style={{ marginTop: "1rem" }} data-testid="order-id">
            Order ID: <strong>{orderId}</strong>
          </p>
        )}
        <p style={{ marginTop: "1rem" }}>
          Thank you for your order. <Link href="/products">Continue shopping →</Link>
        </p>
      </div>
    </div>
  );
}
