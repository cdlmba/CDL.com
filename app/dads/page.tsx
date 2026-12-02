import { ContentPage } from "@/app/components/ContentPage";
import { pageMetadata, pages } from "@/lib/pages";

export const metadata = pageMetadata(pages.dads);

export default function DadsPage() {
  return <ContentPage page={pages.dads} />;
}
