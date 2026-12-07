import { data } from "react-router";
import { API_URL } from "~/utils/apiUrl";

// Long enough for a slow tour, short enough that requests don't pile up
// while the API is struggling.
export const API_TIMEOUT_MS = 10_000;

// The API's JSON. Failures are thrown as responses the error boundary shows:
// the API's own 4xx status (so a missing tour is a 404), 502 for anything
// else it gets wrong, and 504 when it doesn't answer in time.
export const fetchData = async (url: string) => {
  let response: Response;
  try {
    response = await fetch(url, {
      referrerPolicy: "strict-origin-when-cross-origin",
      body: null,
      method: "GET",
      mode: "cors",
      credentials: "include",
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = (error as Error)?.name === "TimeoutError";
    throw data(timedOut ? "Gateway Timeout" : "Bad Gateway", {
      status: timedOut ? 504 : 502,
    });
  }

  if (!response.ok) {
    const status =
      response.status >= 400 && response.status < 500 ? response.status : 502;
    throw data(response.statusText || "Error", { status });
  }

  try {
    return await response.json();
  } catch {
    throw data("Bad Gateway", { status: 502 });
  }
};

export const getTourSets = async () => {
  const response = await fetchData(`${API_URL}/public/v4/public/tour-sets`);
  return await response;
};

export const getTourSet = async (tenant: string) => {
  const response = await fetchData(
    `${API_URL}/public/tour-sets?subdir=${tenant}`,
  );
  return response.data[0];
};

export const getTours = async (tenant: string) => {
  const response = await fetchData(`${API_URL}/${tenant}/v4/public/tours`);
  return response;
};

// A 404 from fetchData. The server renders without the visitor's cookies,
// so an unpublished tour is a 404 there even for its authors; loaders treat
// it as "nothing yet" and look again in the browser once signed in.
export const isNotFound = (error: unknown) =>
  (error as { init?: { status?: number } })?.init?.status === 404;

export const unlessNotFound = async <T>(request: Promise<T>) => {
  try {
    return await request;
  } catch (error) {
    if (isNotFound(error)) return undefined;
    throw error;
  }
};

// Any failure, a 401 included, just means not signed in.
export const isSignedIn = async () => {
  try {
    const response = await fetchData(`${API_URL}/public/users?me=true`);
    return Boolean(response?.data?.id);
  } catch {
    return false;
  }
};

export const getTour = async (tenant: string, tour: number | string) => {
  const response = await fetchData(
    `${API_URL}/${tenant}/v4/public/tours/${tour}`,
  );
  return response;
};
