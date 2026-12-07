import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchData, isSignedIn, unlessNotFound } from "./data";

const thrown = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return error as { init?: { status?: number } };
  }
  throw new Error("expected a throw");
};

const respond = (response: Response | Error) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      if (response instanceof Error) throw response;
      return response;
    }),
  );

describe("fetchData", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the API's JSON", async () => {
    respond(new Response(JSON.stringify({ tour: 1 })));
    expect(await fetchData("/t")).toEqual({ tour: 1 });
  });

  it("passes a missing tour on as a 404", async () => {
    respond(new Response("", { status: 404 }));
    expect((await thrown(fetchData("/t"))).init?.status).toBe(404);
  });

  it("calls a server error or a body that isn't JSON a bad gateway", async () => {
    respond(new Response("oops", { status: 500 }));
    expect((await thrown(fetchData("/t"))).init?.status).toBe(502);
    respond(new Response(""));
    expect((await thrown(fetchData("/t"))).init?.status).toBe(502);
  });

  it("gives up with a 504 when the API doesn't answer in time", async () => {
    respond(new DOMException("timed out", "TimeoutError"));
    expect((await thrown(fetchData("/t"))).init?.status).toBe(504);
  });
});

describe("isSignedIn", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is false when the API refuses", async () => {
    respond(new Response("", { status: 401 }));
    expect(await isSignedIn()).toBe(false);
  });

  it("is true for a user", async () => {
    respond(new Response(JSON.stringify({ data: { id: "1" } })));
    expect(await isSignedIn()).toBe(true);
  });
});

describe("unlessNotFound", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("turns a 404 into nothing", async () => {
    respond(new Response("", { status: 404 }));
    expect(await unlessNotFound(fetchData("/t"))).toBeUndefined();
  });

  it("still throws anything else", async () => {
    respond(new Response("", { status: 500 }));
    expect((await thrown(unlessNotFound(fetchData("/t")))).init?.status).toBe(
      502,
    );
  });
});
