import { expect, open, test } from "nsh/test";

test("shows login when unauthenticated", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    network: {
      "*": {
        status: 200,
        body: {
          code: 1002,
          message: "未登录",
          data: null,
          meta: {},
          trace_id: "",
        },
      },
    },
  });

  await app.waitFor("text:ARCANA");
  expect(app.texts()).toContain("ARCANA");
});
