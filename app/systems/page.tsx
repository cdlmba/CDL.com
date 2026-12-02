import { ContentPage } from "@/app/components/ContentPage";
import { pageMetadata, pages } from "@/lib/pages";

export const metadata = pageMetadata(pages.systems);

export default function SystemsPage() {
  return <ContentPage page={pages.systems} />;
}
