import Callback from "../pages/Callback";
import CompactLayout from "../layouts/CompactLayout";
import ConfigError from "../pages/ConfigError";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/404";
import SsoCallback from "../pages/SsoCallback";
import SsoLoginPage from "../pages/SsoLoginPage";
import classicLoginLayout from "../layouts/auth/classic";
import config from "../config/config";
import modernLoginLayout from "../layouts/auth/modern";
import specialLoginLayout from "../layouts/auth/special";

import type { ComponentType, ReactElement, ReactNode } from "react";
import { Helmet, HelmetProvider } from "react-helmet-async";
import { Route, Routes } from "react-router-dom";

const loginLayouts: Record<
  string,
  ComponentType<{ image?: string; title?: string }>
> = {
  classic: classicLoginLayout as ComponentType<{
    image?: string;
    title?: string;
  }>,
  modern: modernLoginLayout as ComponentType<{
    image?: string;
    title?: string;
  }>,
  special: specialLoginLayout as ComponentType<{
    image?: string;
    title?: string;
  }>,
};

export interface AppRoute {
  container: ReactElement;
  childs: {
    layout: ReactElement;
    pages: { path: string; element: ReactNode }[];
  }[];
}

export default function RouteManager({ routes }: { routes: AppRoute[] }) {
  const { name } = config();
  const loginConfig = config().template?.login;

  const isLoginConfigured = config().project && loginConfig;

  const LoginLayout =
    loginLayouts[loginConfig?.variant ?? ""] || modernLoginLayout;

  return (
    <HelmetProvider>
      <Helmet>
        {name ? <title>{name}</title> : null}
        {loginConfig?.icon ? <link rel="icon" href={loginConfig.icon} /> : null}
      </Helmet>
      <Routes>
        {isLoginConfigured && (
          <>
            <Route
              path="/login"
              element={<LoginLayout image={loginConfig.image} />}
            >
              <Route index element={<LoginPage />} />
            </Route>
            <Route
              path="/sso"
              element={<LoginLayout image={loginConfig.image} />}
            >
              <Route index element={<SsoLoginPage />} />
            </Route>
            <Route path="/callback" element={<Callback />} />
            <Route path="/sso/callback" element={<SsoCallback />} />
            <Route
              path="/google/callback"
              element={<SsoCallback provider="GOOGLE" />}
            />
          </>
        )}

        {routes.map((route, i: number) => (
          <Route key={i} path="/" element={route.container}>
            {route.childs.map((child, j: number) => (
              <Route key={j} path="/" element={child.layout}>
                {child.pages.map((page, k: number) => (
                  <Route key={k} path={page.path} element={page.element} />
                ))}
              </Route>
            ))}
          </Route>
        ))}

        <Route path="*" element={<CompactLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="/config-error" element={<ConfigError />} />
      </Routes>
    </HelmetProvider>
  );
}
