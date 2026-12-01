import Box from "@mui/material/Box";
import type { ChangeEvent } from "react";
import IconButton from "@mui/material/IconButton";
import Iconify from "../../../components/Iconify";
import InputAdornment from "@mui/material/InputAdornment";
import InputBase from "@mui/material/InputBase";
import Label from "../../../components/label";
import List from "@mui/material/List";
import ResultItem from "./result-item";
import Scrollbar from "../../../components/scrollbar";
import SearchNotFound from "../../../components/search-not-found";
import Stack from "@mui/material/Stack";
import SvgColor from "../../../components/svg-color";
import type { Theme } from "@mui/material/styles";
import { alpha } from "@mui/material/styles";
import { applyFilter } from "./utils";
import config from "../../../config/config";
import { getIconifyUrl } from "../../../utils/iconify-url";
import match from "autosuggest-highlight/match";
import oauth from "../../../http/oauth";
import parse from "autosuggest-highlight/parse";
import { resetProjectSelection } from "../../../utils/storage-available";
import { useBoolean } from "../../../hooks/use-boolean";
import { useEffect } from "react";
import { useEventListener } from "../../../hooks/use-event-listener";
import { useNavigate } from "react-router-dom";
import useProjects from "../../../hooks/useProjects";

import { Button, DialogActions } from "@mui/material";
import Dialog, { dialogClasses } from "@mui/material/Dialog";
import React, { useCallback, useState } from "react";
import { publish, useEvent } from "@nucleoidai/react-event";
import { storage, useStorage } from "@nucleoidjs/webstorage";
import { useMediaQuery, useTheme } from "@mui/material";

function ProjectBar() {
  const label = config().template?.projectBar?.label;
  const { appId, credentials } = config();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down(435));
  const { loading, projects, error, getProjects } = useProjects();

  const [projectCreated] = useEvent("PROJECT_CREATED", { project: null });

  useEffect(
    () => {
      console.log("ProjectBar useEffect", projectCreated);

      getProjects();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projectCreated]
  );

  const [selectedProjectId] = useStorage<string>("link", "projectid", "");

  const [selectedProject, setSelectedProject] = useState<{
    id?: string;
    name?: string;
    icon?: string;
  }>();

  const navigate = useNavigate();

  const search = useBoolean();

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(
    () => {
      if (!projects?.length) {
        return;
      }

      if (!selectedProjectId) {
        search.onTrue();
      } else if (
        !projects.some((project) => project.id === selectedProjectId)
      ) {
        resetProjectSelection();
        search.onTrue();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projects]
  );

  useEffect(
    () => {
      if (projects?.length === 0 && !loading && !error) {
        publish("PLATFORM", "PROJECT_BAR_DIALOG", {
          open: true,
        });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projects, loading, error]
  );

  useEffect(
    () => {
      if (projectCreated.project) {
        handleSelect(projectCreated.project);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projectCreated]
  );

  useEffect(() => {
    setSelectedProject(
      projects.find((project) => project.id === selectedProjectId)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects]);

  const AddNewDialogOpen = () => {
    publish("PLATFORM", "PROJECT_BAR_DIALOG", {
      open: true,
    });
  };

  const handleSelect = (project: { id: string; name?: string }) => {
    const { id: projectId } = project;

    const identityProviderRaw = storage.get("link", "identityprovider");
    const identityProvider = identityProviderRaw?.toUpperCase();

    const payload: Record<string, unknown> = {
      appId,
      projectId,
      identityProvider,
    };

    if (identityProvider === "DEMO") {
      payload.username = credentials?.username;
      payload.password = credentials?.password;
    } else {
      payload.refreshToken = storage.get("link", "refreshtoken");
    }

    const request = oauth.post("/oauth", payload);

    request
      .then(({ data }) => {
        const { refreshToken, accessToken } = data;
        storage.set("link", "accesstoken", accessToken);
        storage.set("link", "refreshtoken", refreshToken);
        storage.set("link", "projectid", projectId);
      })
      .finally(() => {
        setSelectedProject(project);
        publish("PROJECT_SELECTED", { projectId });
        search.onFalse();
        setSearchQuery("");
      });
  };

  const handleClose = useCallback(() => {
    search.onFalse();
    setSearchQuery("");
  }, [search]);

  const handleKeyDown = (event: Event) => {
    const keyEvent = event as KeyboardEvent;
    if (keyEvent.key === "k" && keyEvent.metaKey) {
      search.onToggle();
      setSearchQuery("");
    }
  };

  useEventListener("keydown", handleKeyDown);

  const handleSearch = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  }, []);

  const dataFiltered = applyFilter({
    inputData: projects,
    query: searchQuery,
  });
  const notFound = searchQuery && !dataFiltered.length;

  const renderItems = () => (
    <List data-cy="item-list" disablePadding>
      {dataFiltered.map((item) => {
        const title = item?.name;
        const icon = item?.icon;
        const organizationName = item?.organization?.name;
        const partsTitle = parse(title, match(title, searchQuery));
        return (
          <ResultItem
            name={organizationName}
            icon={icon || "eva:question-mark-circle"}
            title={partsTitle}
            key={`${title}`}
            groupLabel={searchQuery && title}
            onClickItem={() => {
              handleSelect(item);
              navigate(`/`, { replace: true });
            }}
          />
        );
      })}
    </List>
  );

  const renderButton = (
    <Stack
      direction="row"
      sx={{
        alignItems: "center",
        justifyContent: "flex-start",
        width: "100%",
      }}
    >
      <IconButton
        data-cy="open-select-bar-button"
        onClick={search.onTrue}
        sx={{
          color: "text.disabled",
          typography: "subtitle2",
          "& .svg-color": {
            background: (theme: Theme) =>
              selectedProjectId
                ? `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 100%)`
                : "gray",
          },
        }}
      >
        <SvgColor
          src={
            selectedProjectId
              ? getIconifyUrl(selectedProject?.icon)
              : getIconifyUrl("ph:circle-duotone")
          }
          sx={{ width: 32, height: 32 }}
        />
      </IconButton>

      {!isSmallScreen && (
        <Label
          color={selectedProjectId ? "primary" : "default"}
          onClick={search.onTrue}
          sx={{
            px: 0.75,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          {selectedProject ? selectedProject.name : "Select Project"}
        </Label>
      )}

      {isSmallScreen && selectedProject && (
        <Label
          color="primary"
          onClick={search.onTrue}
          sx={{
            px: 0.75,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          {(selectedProject.name ?? "").split(" ").slice(0, 2).join(" ")}
        </Label>
      )}
    </Stack>
  );

  const AddNewButton = (
    <DialogActions disableSpacing>
      <Button
        data-cy="add-new-item-button"
        fullWidth={true}
        onClick={AddNewDialogOpen}
      >
        <Label
          sx={{
            width: "100%",
            height: "3rem",
            px: 0.75,
            fontSize: 18,
            color: "text.secondary",
            "&:hover": {
              borderRadius: 1,
              borderColor: (theme: Theme) => theme.palette.primary.main,
              backgroundColor: (theme: Theme) =>
                alpha(
                  theme.palette.primary.main,
                  theme.palette.action.hoverOpacity
                ),
            },
          }}
        >
          Add New {label}
        </Label>
      </Button>
    </DialogActions>
  );

  return (
    <>
      {renderButton}
      <Dialog
        data-cy="select-bar-dialog"
        fullWidth={true}
        maxWidth="sm"
        open={search.value}
        onClose={selectedProjectId ? handleClose : undefined}
        transitionDuration={{
          enter: theme.transitions.duration.shortest,
          exit: 0,
        }}
        sx={{
          [`& .${dialogClasses.container}`]: {
            alignItems: "flex-start",
          },
        }}
        slotProps={{
          paper: {
            sx: {
              mt: 15,
              overflow: "unset",
            },
          },
        }}
      >
        <Box sx={{ p: 3, borderBottom: `solid 1px gray` }}>
          <InputBase
            data-cy="item-input"
            fullWidth={true}
            autoFocus
            placeholder="Search..."
            value={searchQuery}
            onChange={handleSearch}
            startAdornment={
              <InputAdornment position="start">
                <Iconify
                  icon="eva:search-fill"
                  width={24}
                  sx={{ color: "text.disabled" }}
                />
              </InputAdornment>
            }
            endAdornment={
              <Label sx={{ letterSpacing: 1, color: "text.secondary" }}>
                esc
              </Label>
            }
            inputProps={{
              sx: { typography: "h6" },
            }}
          />
        </Box>

        <Scrollbar sx={{ p: 3, pt: 2, height: 400 }}>
          {notFound ? (
            <SearchNotFound query={searchQuery} sx={{ py: 10 }} />
          ) : (
            renderItems()
          )}
        </Scrollbar>
        {AddNewButton}
      </Dialog>
    </>
  );
}

export default ProjectBar;
