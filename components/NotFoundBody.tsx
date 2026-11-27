"use client";

import { ButtonLink, Container } from "./ui";
import { useI18n } from "./i18n";

export function NotFoundBody() {
  const { t } = useI18n();
  return (
    <Container className="pb-16 pt-44 text-center">
      <p className="text-sm font-medium text-muted">404</p>
      <h1 className="font-display mt-4 text-5xl text-ink">{t.notFound.title}</h1>
      <p className="mx-auto mt-5 max-w-md text-ink-2">{t.notFound.body}</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">{t.notFound.home}</ButtonLink>
        <ButtonLink href="/docs" variant="secondary">{t.notFound.docs}</ButtonLink>
      </div>
    </Container>
  );
}
