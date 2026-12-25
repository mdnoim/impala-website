import { permanentRedirect } from "next/navigation";

/**
 * Never reached: next.config.ts serves "/" from app/[locale].
 * This leftover starter file can be deleted.
 */
export default function Page() {
  permanentRedirect("/en/");
}
