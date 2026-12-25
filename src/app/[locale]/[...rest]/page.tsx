import { notFound } from "next/navigation";

/** Any address without a page of its own ends here, so the 404 keeps the header, footer and language. */
export default function Missing() {
  notFound();
}
