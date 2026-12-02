import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import React from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import config from "../../config/config";
import { clearStoragePreservingKeys } from "../../utils/storage-available";
import { logout } from "../../widgets/Login/amplifyAuth";
import { motion } from "framer-motion";
import { useRouter } from "../../routes/hooks";
import { useSettingsContext } from "../../components/settings";
import { useUser } from "../../hooks/use-user";
import { varHover } from "../../components/animate";

import CustomPopover, { usePopover } from "../../components/custom-popover";

export default function AccountPopover() {
  const { options } = config().menu;
  const router = useRouter();
  const { user } = useUser();
  const settings = useSettingsContext();

  const popover = usePopover();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error(error);
    } finally {
      clearStoragePreservingKeys();
      popover.onClose();
      router.replace("/login");
    }
  };

  const handleClickItem = (path: string) => {
    popover.onClose();
    router.push(path);
  };

  return (
    <>
      <IconButton
        component={motion.button}
        whileTap={settings.animation ? "tap" : undefined}
        whileHover={settings.animation ? "hover" : undefined}
        variants={settings.animation ? varHover(1.05) : undefined}
        onClick={popover.onOpen}
        data-cy="account-popover"
        sx={{
          width: 40,
          height: 40,
          background: (theme) => alpha(theme.palette.grey[500], 0.08),
          ...(popover.open && {
            background: (theme) =>
              `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 100%)`,
          }),
        }}
      >
        <Avatar
          data-cy="account-popover-avatar"
          src={user?.avatarUrl}
          alt={user?.name}
          sx={{
            width: 36,
            height: 36,
            border: (theme) => `solid 2px ${theme.palette.background.default}`,
          }}
        >
          {user?.name.charAt(0).toUpperCase()}
        </Avatar>
      </IconButton>

      <CustomPopover
        open={popover.open}
        onClose={popover.onClose}
        sx={{ width: 200, p: 0 }}
      >
        <Box sx={{ p: 2, pb: 1.5 }}>
          <Typography data-cy="account-popover-name" variant="subtitle2" noWrap>
            {user?.name}
          </Typography>

          <Typography variant="body2" sx={{ color: "text.secondary" }} noWrap>
            {user?.email}
          </Typography>
        </Box>

        <Divider sx={{ borderStyle: "dashed" }} />

        <Stack sx={{ p: 1 }}>
          {options.map((option) => (
            <MenuItem
              key={option.label}
              onClick={() => handleClickItem(option.linkTo)}
            >
              {option.label}
            </MenuItem>
          ))}
        </Stack>

        <Divider sx={{ borderStyle: "dashed" }} />

        <MenuItem
          onClick={handleLogout}
          sx={{ m: 1, fontWeight: "fontWeightBold", color: "error.main" }}
        >
          Logout
        </MenuItem>
      </CustomPopover>
    </>
  );
}
