import { notFound } from "next/navigation";

// Any address that matches no page, in any language, gets the site's 404 page in that language.
export const dynamicParams = true;
export default function CatchAll() {
  notFound();
}
