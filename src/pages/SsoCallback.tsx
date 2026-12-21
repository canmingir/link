import Page from "../layouts/Page";
import React from "react";
import config from "../config/config";
import oauth from "../http/oauth";
import { publish } from "@nucleoidai/react-event";
import qs from "qs";
import { storage } from "@nucleoidjs/webstorage";
import { useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";

import { useEffect, useRef } from "react";

function SsoCallback({ provider = "SAML" }: { provider?: "SAML" | "GOOGLE" }) {
  const { name } = config();
  const location = useLocation();
  const navigate = useNavigate();
  const hasProcessed = useRef(false);

  useEffect(
    () => {
      if (hasProcessed.current) {
        return;
      }

      const parsedQuery = qs.parse(location.search, {
        ignoreQueryPrefix: true,
      });
      const code = parsedQuery.code as string | undefined;
      const error = parsedQuery.error as string | undefined;

      if (error) {
        console.error("SSO error:", error);
        navigate("/login?error=" + encodeURIComponent(error));
        return;
      }

      if (!code) {
        console.error("No SSO login code received");
        navigate(
          "/login?error=" + encodeURIComponent("No SSO login code received")
        );
        return;
      }
      hasProcessed.current = true;

      oauth
        .post(`/${provider.toLowerCase()}/token`, { code })
        .then(({ data }) => {
          const accessToken = data.accessToken;
          const refreshToken = data.refreshToken;

          storage.set("link", "accesstoken", accessToken);
          storage.set("link", "refreshtoken", refreshToken);
          storage.set("link", "identityprovider", provider);

          publish("LOGIN", { data: data });

          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );

          navigate("/");
        })
        .catch((error) => {
          console.error("SSO error:", error);
          const errorMessage =
            error.response?.data?.message ||
            error.response?.data ||
            error.message ||
            "Authentication failed";

          navigate("/login?error=" + encodeURIComponent(errorMessage));
        });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [location.search, navigate]
  );

  return <Page title={`${name} - SSO Callback`}></Page>;
}

export default SsoCallback;
