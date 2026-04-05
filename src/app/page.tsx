import Link from "next/link";

export default function Home() {
  return (
    <div>
      <nav>
        <Link href="/">🛒 E-Commerce Training</Link>
        <Link href="/products">Products</Link>
        <Link href="/cart">Cart</Link>
        <Link href="/login">Login</Link>
      </nav>
      <div className="container">
        <h1>Welcome to E-Commerce Training</h1>
        <p style={{ marginTop: "1rem" }}>
          This is a training project. <Link href="/products">Browse products →</Link>
        </p>
      </div>
    </div>
  );
}
