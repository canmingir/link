import config from "../../config/config";
import { publish } from "@nucleoidai/react-event";
import { storage } from "@nucleoidjs/webstorage";
import { useNavigate } from "react-router-dom";

import {
  Button,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
} from "@mui/material";
import React, { useState } from "react";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { inputSx, primaryButtonSx } from "./styles";

export default function DemoLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const { appId, credentials, template } = config();
  const projectBar = template?.projectBar;

  async function handleLogin() {
    try {
      const requestUrl = credentials?.requestUrl || "/api/oauth";

      let projectId;
      const defaultProjectId = "05708cf7-b9bf-4209-95fe-68d9138d2032";

      if (projectBar) {
        projectId = storage.get("link", "projectid");
      } else {
        projectId = defaultProjectId;
      }

      const res = await fetch(requestUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(projectId && { projectId }),
          appId: appId,
          username,
          password,
          identityProvider: "DEMO",
        }),
      });

      if (!res.ok) {
        throw new Error("Incorrect username or password.");
      }

      const data = await res.json();

      storage.set("link", "accesstoken", data.accessToken);
      storage.set("link", "refreshtoken", data.refreshToken);
      storage.set("link", "identityprovider", "DEMO");
      if (projectId) {
        storage.set("link", "projectid", projectId);
      }

      navigate("/");
    } catch (e) {
      publish("GLOBAL_MESSAGE_POSTED", {
        status: true,
        message: (e instanceof Error ? e.message : "") || "Login failed",
        severity: "error",
      });
    }
  }

  return (
    <Stack spacing={2.5} sx={{ mb: 2 }}>
      <Stack spacing={1.5}>
        <TextField
          variant="filled"
          label="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          fullWidth
          sx={inputSx}
          slotProps={{ input: { disableUnderline: true } }}
        />

        <TextField
          variant="filled"
          label="Password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          fullWidth
          sx={inputSx}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              handleLogin();
            }
          }}
          slotProps={{
            input: {
              disableUnderline: true,
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                    size="small"
                    tabIndex={-1}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
      </Stack>

      <Button
        variant="contained"
        onClick={handleLogin}
        size="large"
        fullWidth
        disableElevation
        sx={primaryButtonSx}
      >
        Sign in &rarr;
      </Button>
    </Stack>
  );
}
