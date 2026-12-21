import NucleoidLoginForm from "../../components/NucleoidLoginForm";
import SocialLoginButtons from "../../components/SocialLoginButtons";
import Stack from "@mui/material/Stack";
import config from "../../config/config";
import { storage } from "@nucleoidjs/webstorage";

import { Box, Divider, Link as MuiLink, Typography } from "@mui/material";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

interface OAuthConfig {
  redirectUri: string;
  authUrl: string;
  clientId: string;
  scope: string;
}

const handleOAuthLogin = (
  { redirectUri, authUrl, clientId, scope }: Partial<OAuthConfig>,
  identityProvider?: string
) => {
  const state = JSON.stringify({
    identityProvider: identityProvider,
  });
  const encodedState = encodeURIComponent(state);
  window.location.href = `${authUrl}?client_id=${clientId}&scope=${scope}&response_type=code&redirect_uri=${redirectUri}&state=${encodedState}`;
};

const handleGoogleLogin = (
  google: { loginUrl?: string } & Partial<OAuthConfig>
) => {
  if (!google.loginUrl) {
    handleOAuthLogin(google, "google");
    return;
  }

  const { appId, template } = config();
  const url = new URL(google.loginUrl, window.location.origin);
  const projectId = template?.projectBar
    ? storage.get("link", "projectid")
    : null;

  url.searchParams.set("appId", appId);
  if (projectId) {
    url.searchParams.set("projectId", String(projectId));
  }

  window.location.href = url.toString();
};

interface LoginFormProps {
  icon?: string;
  name?: string;
  formColor?: string;
}

function LoginForm(_props?: LoginFormProps) {
  const { name, project = {}, credentials } = config();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const providerCheck =
    credentials?.provider === "COGNITO" || credentials?.provider === "DEMO";

  const hasContent = !providerCheck || !!project.nucleoid;

  const renderHead = hasContent ? (
    <Stack spacing={2} sx={{ mb: 5 }}>
      <Typography variant="h4">Sign in to {name}</Typography>
      {project.nucleoid && (
        <Stack direction="row" spacing={0.5}>
          <Typography variant="body2">New user?</Typography>

          <MuiLink variant="subtitle2">Create an account</MuiLink>
        </Stack>
      )}
    </Stack>
  ) : null;

  const renderForm = (
    <>
      {!!project.nucleoid && (
        <>
          <NucleoidLoginForm
            email={email}
            password={password}
            setEmail={setEmail}
            setPassword={setPassword}
            // TODO: Add function for login without Oauth 2.0
            onSubmit={() =>
              handleOAuthLogin((project.nucleoid ?? {}) as Partial<OAuthConfig>)
            }
          />
          <Typography
            variant="body2"
            sx={{ width: "100%", textAlign: "center" }}
          >
            Don&apos;t have an account ?
            <MuiLink
              href="/console/login2"
              variant="body2"
              sx={{ display: "flex", justifyContent: "center" }}
            >
              Sign Up Now
            </MuiLink>
          </Typography>

          <Divider sx={{ width: "100%", margin: "1rem 0" }}>
            <Box sx={{ px: 2 }}>or</Box>
          </Divider>
        </>
      )}
      <SocialLoginButtons
        googleEnable={!!project.google}
        onGoogle={() => handleGoogleLogin({ ...project.google })}
        githubEnable={!!project.github}
        onGithub={() => handleOAuthLogin({ ...project.github }, "github")}
        linkedinEnable={!!project.linkedin}
        onLinkedin={() => handleOAuthLogin({ ...project.linkedin }, "linkedin")}
        ssoEnable={!!project.saml}
        onSso={() => navigate("/sso")}
      />
    </>
  );

  return (
    <>
      {renderHead} {renderForm}
    </>
  );
}
export default LoginForm;
