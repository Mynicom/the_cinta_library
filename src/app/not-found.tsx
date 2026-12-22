import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-site py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-burgundy">404</p>
      <h1 className="page-heading mt-3">Page not found</h1>
      <p className="mt-4 text-sm text-muted">
        The page you requested does not exist in the catalogue.
      </p>
      <Link href="/" className="btn btn-primary mt-8">
        Return home
      </Link>
    </div>
  );
}
