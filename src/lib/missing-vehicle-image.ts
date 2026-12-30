export function missingVehicleImage(label: string): string {
  const escaped = label.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c] ?? c));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
    <rect width="1200" height="750" fill="#efece4"/>
    <g transform="translate(360,255)" opacity="0.22">
      <path d="M40 120 L95 45 C110 25 135 16 165 16 L315 16 C350 16 375 30 392 52 L440 112 L462 122 C474 127 480 138 480 152 L480 176 C480 185 473 192 464 192 L16 192 C7 192 0 185 0 176 L0 148 C0 133 15 123 40 120 Z" fill="#20211d"/>
      <circle cx="115" cy="192" r="34" fill="#efece4"/>
      <circle cx="115" cy="192" r="21" fill="#20211d"/>
      <circle cx="365" cy="192" r="34" fill="#efece4"/>
      <circle cx="365" cy="192" r="21" fill="#20211d"/>
    </g>
    <text x="600" y="510" text-anchor="middle" fill="#20211d" font-family="Inter, Manrope, system-ui, sans-serif" font-size="34" font-weight="600" letter-spacing="-0.6">${escaped}</text>
    <text x="600" y="550" text-anchor="middle" fill="#6b6d63" font-family="Inter, Manrope, system-ui, sans-serif" font-size="20">Exterior photo research pending</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
