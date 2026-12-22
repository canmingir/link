import axios from "axios";
import config from "../config/config";
import oauth from "./oauth";
import { publish } from "@nucleoidai/react-event";
import { resetProjectSelection } from "../utils/storage-available";
import { storage } from "@nucleoidjs/webstorage";

const instance = axios.create({
  headers: {
    common: {
      "Content-Type": "application/json",
    },
  },
});

instance.interceptors.request.use((request) => {
  const { base } = config();
  const accessToken = storage.get("link", "accesstoken");

  if (!accessToken) {
    window.location.href = base === "/" ? "/login" : `${base}/login`;
  }

  request.headers["Authorization"] = `Bearer ${accessToken}`;

  publish("LOADED", { loading: true });

  return request;
});

let isRefreshing = false;
let failedQueue: {
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
}[] = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  failedQueue = [];
}

function usesServerGoogleLogin() {
  const google = config().project?.google;
  return !!google && "loginUrl" in google;
}

function requestRefresh(refreshToken: string) {
  const identityProvider = storage.get("link", "identityprovider");

  if (identityProvider === "SAML") {
    return oauth.post("/saml/refresh", { refreshToken });
  }

  if (identityProvider === "GOOGLE" && usesServerGoogleLogin()) {
    return oauth.post("/google/refresh", { refreshToken });
  }

  return oauth.post("/oauth", {
    refreshToken,
    appId: config().appId,
    projectId: storage.get("link", "projectid"),
    identityProvider,
  });
}

async function doRefresh() {
  const refreshToken = storage.get("link", "refreshtoken");
  const { data } = await requestRefresh(refreshToken);

  storage.set("link", "accesstoken", data.accessToken);
  if (data.refreshToken) {
    storage.set("link", "refreshtoken", data.refreshToken);
  }
  return data.accessToken;
}

async function isDeletedProject(requestUrl: string) {
  const projectId = requestUrl.match(/\/projects\/([^/]+)/)?.[1];
  if (!projectId) {
    return false;
  }

  const { data: projects } = await instance.get("/projects");
  const stillExists = projects.some(
    (project: { id: string }) => project.id === projectId
  );

  if (!stillExists && storage.get("link", "projectid") === projectId) {
    resetProjectSelection();
  }
  return !stillExists;
}

instance.interceptors.response.use(
  (response) => {
    publish("LOADED", { loading: false });
    return response;
  },
  async (error) => {
    publish("LOADED", { loading: false });
    const originalRequest = error.config;
    const statusCode = error.response?.status;

    if (statusCode === 401 && !originalRequest._retried) {
      originalRequest._retried = true;

      const usedToken = originalRequest.headers["Authorization"]?.replace(
        "Bearer ",
        ""
      );
      const storedToken = storage.get("link", "accesstoken");

      if (storedToken && storedToken !== usedToken) {
        originalRequest.headers["Authorization"] = `Bearer ${storedToken}`;
        return instance(originalRequest);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers["Authorization"] = `Bearer ${token}`;
          return instance(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        const token = await doRefresh();
        processQueue(null, token);
        originalRequest.headers["Authorization"] = `Bearer ${token}`;
        return instance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        const { base } = config();
        storage.remove("link", "accesstoken");
        storage.remove("link", "refreshtoken");
        window.location.href = `${window.location.origin}${base}/login`;
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    switch (statusCode) {
      case 400:
        publish("GLOBAL_MESSAGE_POSTED", {
          status: true,
          message: "BAD REQUEST",
          severity: "warning",
        });
        break;
      case 403:
        publish("GLOBAL_MESSAGE_POSTED", {
          status: true,
          message: "ERROR",
          severity: "warning",
        });
        break;
      case 404: {
        const isStale = await isDeletedProject(
          originalRequest?.url || ""
        ).catch(() => false);

        if (!isStale) {
          publish("GLOBAL_MESSAGE_POSTED", {
            status: true,
            message: "NOT FOUND",
            severity: "warning",
          });
        }
        break;
      }
      case 500:
        publish("GLOBAL_MESSAGE_POSTED", {
          status: true,
          message: "INTERNAL SERVER ERROR",
          severity: "warning",
        });
        break;
      case 502:
        publish("GLOBAL_MESSAGE_POSTED", {
          status: true,
          message: "BAD GATEWAY",
          severity: "warning",
        });
        break;
    }
    return Promise.reject(error);
  }
);

export const fetcher = (url: string) =>
  instance.get(url).then((res) => res.data);

export default instance;
