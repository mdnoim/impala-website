import { BrandIcon } from "./icons";

/** The main action everywhere on the site: a WhatsApp message, already written. */
export function WhatsAppLink({ href, children, className = "", tone = "palm" }: { href: string; children: React.ReactNode; className?: string; tone?: "palm" | "paper" }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={`inline-flex min-h-13 items-center justify-center gap-3 rounded-full px-7 font-medium transition-colors duration-300 ${tone === "palm" ? "bg-palm text-paper hover:bg-ink" : "bg-paper text-ink hover:bg-rose"} ${className}`}>
      <BrandIcon name="whatsapp" className="size-5" />
      {children}
    </a>
  );
}
