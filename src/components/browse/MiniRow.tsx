import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/ui/UiProvider";
import { mediaUrl } from "@/lib/media";

/** A compact result beside the map. */
export function MiniRow({ href, image, title, sub, price, suffix }: { href: string; image: string; title: string; sub: string; price: number | string; suffix?: string }) {
  return (
    <Link href={href} className="group flex gap-4 rounded-2xl p-2 transition-colors hover:bg-sand">
      <span className="relative block size-20 shrink-0 overflow-hidden rounded-xl bg-sand">
        <Image src={mediaUrl(image)} alt="" fill sizes="5rem" quality={70} className="object-cover" />
      </span>
      <span className="min-w-0 self-center">
        {/* dir="auto" so a long Latin name on an Arabic page is cut at its end, not its start. */}
        <span className="flex font-medium"><span dir="auto" className="truncate">{title}</span></span>
        <span className="block truncate text-[0.875rem] text-muted">{sub}</span>
        <span className="price mt-1 block text-[1.0625rem]">{typeof price === "string" ? price : <Price aed={price} />}{suffix && <span className="ms-1 font-sans text-[0.8125rem] font-normal text-muted">{suffix}</span>}</span>
      </span>
    </Link>
  );
}
