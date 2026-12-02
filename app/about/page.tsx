import { ContentPage } from "@/app/components/ContentPage";
import { pageMetadata, pages } from "@/lib/pages";

export const metadata = pageMetadata(pages.about);

export default function AboutPage() {
  return <ContentPage page={pages.about} />;
}
