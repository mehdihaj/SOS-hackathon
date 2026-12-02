import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportHiggsfieldError } from "../lib/higgsfield-error-reporting";
// Page metadata (browser <title>/favicon + social og: tags), read at BUILD time.
import appMetaJson from "../app-meta.json";
import { LangProvider, useLang } from "../i18n/lang";
import { PrototypeNotice, SiteFooter, SiteHeader } from "../components/site/chrome";
import { FaqChat } from "../components/chat/faq-chat";
import { SosIntro } from "../components/intro/sos-intro";
import { FollowerCursor } from "../components/site/cursor";

declare const __HF_DESIGN_INSPECTOR__: boolean;

const DEFAULT_TITLE = "Ticket Merci";
const DEFAULT_DESCRIPTION =
  "Prototype de hackathon non officiel : photographiez votre ticket, retrouvez votre Don volontaire SOS et voyez l'effort collectif (démo).";

type AppMeta = {
  og_title?: string | null;
  og_description?: string | null;
  og_image_url?: string | null;
  favicon_url?: string | null;
  og_video_url?: string | null;
};

const appMeta = appMetaJson as AppMeta;

// favicon/og images live in THIS app's own /assets; strip any stale
// higgsfield-app host down to a root-relative path.
const APP_HOST_ZONES = ["higgsfield.app", "higgsfield-dev.app"];

function toOwnAssetUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (value.startsWith("/")) return value;
  try {
    const u = new URL(value);
    const isAppHost = APP_HOST_ZONES.some(
      (zone) => u.hostname === zone || u.hostname.endsWith(`.${zone}`),
    );
    if (isAppHost) return u.pathname + u.search;
    return value;
  } catch {
    return value;
  }
}

// Social crawlers need an absolute og:image URL.
const SITE_URL = "https://merci-ticket-sos.mehdihaj.workers.dev";
const absolute = (path: string) => (path.startsWith("/") ? `${SITE_URL}${path}` : path);

const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Quicksand:wght@500;600;700&display=swap";

function buildHead(meta: AppMeta) {
  const title = meta.og_title ?? DEFAULT_TITLE;
  const description = meta.og_description ?? DEFAULT_DESCRIPTION;
  const ogPath = toOwnAssetUrl(meta.og_image_url);
  const ogImage = ogPath ? absolute(ogPath) : null;
  const favicon = toOwnAssetUrl(meta.favicon_url) ?? "/favicon.svg";

  return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title },
      { name: "description", content: description },
      { name: "theme-color", content: "#0E0868" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_TN" },
      { property: "og:url", content: SITE_URL },
      { name: "twitter:card", content: ogImage ? "summary_large_image" : "summary" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      ...(ogImage
        ? [
            { property: "og:image", content: ogImage },
            { name: "twitter:image", content: ogImage },
          ]
        : []),
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" as const },
      { rel: "stylesheet", href: FONTS_HREF },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: favicon, type: favicon.endsWith(".svg") ? "image/svg+xml" : undefined },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/site.webmanifest" },
    ],
  };
}

function NotFoundComponent() {
  const { t } = useLang();
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl font-extrabold text-sos-navy">{t.notFound.title}</h1>
      <p className="mt-3 font-ui text-lg text-ink/80">{t.notFound.body}</p>
      <a href="/" className="btn-primary btn-primary--lg mt-8">
        {t.notFound.home}
      </a>
    </main>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const { t } = useLang();
  useEffect(() => {
    reportHiggsfieldError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-extrabold text-sos-navy">{t.error.title}</h1>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="btn-primary"
        >
          {t.error.retry}
        </button>
        <a href="/" className="btn-secondary">
          {t.notFound.home}
        </a>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => buildHead(appMeta),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  // French + LTR is the server default; LangProvider switches lang/dir on the
  // client when the visitor picks Arabic.
  return (
    <html lang="fr" dir="ltr">
      <head>
        <HeadContent />
      </head>
      <body>
        <LangProvider>
          <SosIntro />
          <SkipLink />
          <PrototypeNotice />
          <SiteHeader />
          {children}
          <SiteFooter />
          <FaqChat />
          <FollowerCursor />
        </LangProvider>
        <Scripts />
      </body>
    </html>
  );
}

function SkipLink() {
  const { t } = useLang();
  return (
    <a href="#main" className="skip-link">
      {t.skip}
    </a>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    if (!__HF_DESIGN_INSPECTOR__) {
      return;
    }

    void import("../module/design-inspector/runtime")
      .then(({ installHiggsfieldDesignInspector }) => {
        installHiggsfieldDesignInspector();
      })
      .catch((error) => {
        reportHiggsfieldError(
          error instanceof Error ? error : new Error("Failed to load design inspector"),
          {
            boundary: "higgsfield_design_inspector_import",
          },
        );
      });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
