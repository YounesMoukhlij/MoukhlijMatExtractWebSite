import type { Metadata } from "next";
import { NotFoundBody } from "@/components/NotFoundBody";

export const metadata: Metadata = { title: "404" };

export default function NotFound() {
  return <NotFoundBody />;
}
