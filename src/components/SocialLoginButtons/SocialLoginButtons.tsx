import { Button } from "@mui/material";
import styles from "../../widgets/LoginForm/LoginFormStyles";

import { GitHub, Google, LinkedIn, VpnKey } from "@mui/icons-material";

const SocialLoginButtons = ({
  googleEnable,
  onGoogle,
  githubEnable,
  onGithub,
  linkedinEnable,
  onLinkedin,
  ssoEnable,
  onSso,
}: {
  googleEnable?: boolean;
  onGoogle?: () => void;
  githubEnable?: boolean;
  onGithub?: () => void;
  linkedinEnable?: boolean;
  onLinkedin?: () => void;
  ssoEnable?: boolean;
  onSso?: () => void;
}) => {
  return (
    <>
      {githubEnable && (
        <Button
          startIcon={<GitHub />}
          data-cy="github-login-button"
          variant="contained"
          color="primary"
          sx={styles.githubButtonStyle}
          onClick={onGithub}
        >
          Continue with GitHub
        </Button>
      )}

      {googleEnable && (
        <Button
          startIcon={<Google style={{ color: "#DB4437" }} />}
          variant="contained"
          color="primary"
          sx={styles.googleButtonStyle}
          onClick={onGoogle}
        >
          Continue with Google
        </Button>
      )}
      {linkedinEnable && (
        <Button
          startIcon={<LinkedIn />}
          variant="contained"
          sx={styles.linkedinButtonStyle}
          onClick={onLinkedin}
        >
          Continue with LinkedIn
        </Button>
      )}
      {ssoEnable && (
        <Button
          startIcon={<VpnKey />}
          data-cy="sso-login-button"
          variant="contained"
          sx={styles.ssoButtonStyle}
          onClick={onSso}
        >
          Continue with SSO
        </Button>
      )}
    </>
  );
};

export default SocialLoginButtons;
