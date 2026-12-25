import { HomesPage, homesMeta } from "@/components/page/HomesPage";
import type { PageProps } from "@/lib/page";

export const generateMetadata = ({ params }: PageProps) => homesMeta(params, "rent");

export default function Page({ params }: PageProps) {
  return <HomesPage params={params} page="rent" purpose="rent" />;
}
