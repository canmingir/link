import Page from "../layouts/Page";
import React, { useState } from "react";
import config from "../config/config";
import { storage } from "@nucleoidjs/webstorage";
import { useNavigate } from "react-router-dom";

import { Box, Button, Stack, TextField, Typography } from "@mui/material";
import { inputSx, primaryButtonSx } from "../widgets/Login/styles";

const DEFAULT_SAML_PROJECT_ID = "a829d2d6-8e52-41cd-ac10-0c92b21debcf";

function SsoLoginPage() {
  const { name, project = {}, appId, template } = config();
  const projectBar = template?.projectBar;
  const navigate = useNavigate();

  const [tenantKey, setTenantKey] = useState("");

  const handleContinue = () => {
    const loginUrl = project.saml?.loginUrl;

    if (!loginUrl || !tenantKey.trim()) return;

    let projectId = projectBar ? storage.get("link", "projectid") : null;

    if (!projectId) {
      projectId = DEFAULT_SAML_PROJECT_ID;
      storage.set("link", "projectid", projectId);
    }

    const redirectUrl = new URL(loginUrl);
    redirectUrl.searchParams.set("appId", appId);
    redirectUrl.searchParams.set("projectId", projectId);
    redirectUrl.searchParams.set("tenant", tenantKey.trim());

    window.location.href = redirectUrl.toString();
  };

  return (
    <Page title={`${name} - SSO`}>
      <Stack
        spacing={0}
        sx={{
          mb: 4,
          position: "relative",
        }}
      >
        <Typography
          variant="overline"
          sx={{
            color: "primary.main",
            fontWeight: 700,
            letterSpacing: "0.2em",
            fontSize: "0.65rem",
            mb: 1,
          }}
        >
          {name}
        </Typography>

        <Typography
          variant="h3"
          sx={{ fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}
        >
          Sign in with SSO
        </Typography>

        <Typography variant="body2" sx={{ color: "text.secondary", mt: 1.5 }}>
          Enter your company ID to continue.
        </Typography>

        <Box
          sx={{
            mt: 2,
            width: 32,
            height: 3,
            borderRadius: 2,
            bgcolor: "primary.main",
          }}
        />
      </Stack>

      <Stack spacing={2.5} sx={{ mb: 2 }}>
        <TextField
          variant="filled"
          label="Company ID"
          value={tenantKey}
          onChange={(e) => setTenantKey(e.target.value)}
          fullWidth
          autoFocus
          sx={inputSx}
          slotProps={{ input: { disableUnderline: true } }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleContinue();
          }}
        />

        <Button
          variant="contained"
          onClick={handleContinue}
          size="large"
          fullWidth
          disableElevation
          sx={primaryButtonSx}
        >
          Continue &rarr;
        </Button>

        <Button variant="text" fullWidth onClick={() => navigate("/login")}>
          Back to login
        </Button>
      </Stack>
    </Page>
  );
}

export default SsoLoginPage;
