import { notFound } from "next/navigation";

// A static site has no server to answer unknown addresses, so each language gets one prerendered 404 page here
// (/<lang>/404/). public/404.html, which GitHub Pages serves for every missing address, sends visitors to it.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ rest: ["404"] }];
}
export default function CatchAll() {
  notFound();
}
