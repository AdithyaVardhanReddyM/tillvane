export default function Logo({ size = 28 }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#0E7C66" />
        <path d="M9 22 L16 8 L23 22 L16 18 Z" fill="#fff" />
      </svg>
      <span className="logo-word">Tillvane</span>
    </span>
  );
}
