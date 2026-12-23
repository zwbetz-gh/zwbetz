import { TanStackDevtools } from "@tanstack/react-devtools";
import {
  createRootRoute,
  HeadContent,
  Link,
  Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import Footer from "#/components/Footer";
import Header from "#/components/Header";
import Page from "#/components/Page";
import { pageHead } from "#/site/page-metadata";
import appCss from "#/styles.css?url";

const THEME_INIT_SCRIPT = `(function(){try{var stored=window.localStorage.getItem('theme');var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      ...pageHead({ title: "Page not found" }).meta,
    ],
    links: [
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "Zachary Betz RSS",
        href: "/rss.xml",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
});

function NotFound(): React.JSX.Element {
  return (
    <Page title="Page not found">
      <h1>404 — Page not found</h1>
      <p>The page you’re looking for could not be found.</p>
      <p>
        <Link to="/">Go home</Link> or <Link to="/wiki">browse the wiki</Link>.
      </p>
    </Page>
  );
}

function RootDocument({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* oxlint-disable-next-line react/no-danger -- The theme initialization script is a static, local constant. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="flex min-h-dvh flex-col font-sans antialiased [overflow-wrap:anywhere]">
        <a
          className="absolute -top-40 left-5 z-50 rounded-xl border-2 border-ink bg-accent p-3 text-ink focus:top-4"
          href="#content"
        >
          Skip to content
        </a>
        <Header />
        <div id="content" tabIndex={-1} className="flex-1">
          {children}
        </div>
        <Footer />
        {import.meta.env.VITE_SHOW_DEVTOOLS === "true" && (
          <TanStackDevtools
            config={{
              position: "bottom-right",
            }}
            plugins={[
              {
                name: "Tanstack Router",
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        )}
        <Scripts />
      </body>
    </html>
  );
}
