// Official-style WhatsApp logo (files in /public).
// variant="green" for light or navy backgrounds, variant="white" on a green button.
export default function WhatsAppIcon({ className = "w-4 h-4", variant = "green" }) {
  return (
    <img
      src={variant === "white" ? "/whatsapp-white.png" : "/whatsapp-green.png"}
      alt=""
      aria-hidden="true"
      className={`object-contain shrink-0 ${className}`}
    />
  );
}
