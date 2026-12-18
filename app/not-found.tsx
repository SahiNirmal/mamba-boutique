import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap nf"><p className="bebas nf-big">404</p><h1 className="h-lg">This page isn’t in the store</h1>
      <p className="muted">The link may be old or mistyped. Head back home or keep shopping.</p>
      <div className="row-gap"><Link className="btn btn-solid" href="/">Home</Link><Link className="btn btn-outline" href="/shop">Shop</Link></div></div>
  );
}
