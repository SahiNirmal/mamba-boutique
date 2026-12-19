/** Clothing Hub logo, shown exactly as supplied (background removed so it sits on white or dark panels). */
export function Logo({ className = "" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/media/brand/clothing-hub-logo.png" alt="Clothing Hub" width={640} height={373} className={`brand-logo ${className}`} />;
}
