import type { CardActionsProps } from "@mui/material/CardActions";
import type { CardContentProps } from "@mui/material/CardContent";
import type { CardHeaderProps } from "@mui/material/CardHeader";
import type { CardProps } from "@mui/material/Card";
import { useTheme } from "@mui/material/styles";

import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
} from "@mui/material";

const NARROW_WIDTH = 600;
const WIDE_WIDTH = 900;

const modeWidth = {
  narrow: NARROW_WIDTH,
  wide: WIDE_WIDTH,
};
const GlassCard = ({
  children,
  sx = {},
  mode = "narrow",
  ...props
}: CardProps & { mode?: "narrow" | "wide" }) => {
  const theme = useTheme();
  return (
    <Card
      sx={{
        display: "flex",
        flexDirection: "column",
        background: `linear-gradient(135deg, ${theme.palette.primary.main}08 0%, ${theme.palette.secondary.main}05 100%)`,
        backdropFilter: "blur(10px)",
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 2,
        overflow: "hidden",
        width: modeWidth[mode],
        maxWidth: "100%",
        transition: "width 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
        ...sx,
      }}
      {...props}
    >
      {children}
    </Card>
  );
};

const GlassCardHeader = ({
  divider = true,
  sx = {},
  ...props
}: CardHeaderProps & { divider?: boolean }) => (
  <>
    <CardHeader
      sx={{
        px: 1.5,
        py: 0.75,
        "& .MuiCardHeader-title": {
          fontSize: "0.8125rem",
          fontWeight: 600,
          lineHeight: 1.3,
        },
        "& .MuiCardHeader-subheader": {
          fontSize: "0.75rem",
          lineHeight: 1.3,
        },
        ...sx,
      }}
      {...props}
    />
    {divider && <Divider />}
  </>
);

const GlassCardContent = ({ sx = {}, ...props }: CardContentProps) => (
  <CardContent
    sx={{
      flex: 1,
      overflow: "auto",
      position: "relative",
      p: 0,
      "&:last-child": { pb: 0 },
      ...sx,
    }}
    {...props}
  />
);

const GlassCardActions = ({ sx = {}, ...props }: CardActionsProps) => (
  <CardActions
    sx={{
      px: 1.5,
      py: 0.75,
      flexShrink: 0,
      ...sx,
    }}
    {...props}
  />
);

export { GlassCardHeader, GlassCardContent, GlassCardActions };
export default GlassCard;
