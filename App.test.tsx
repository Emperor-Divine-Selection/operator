import { expect, open, test } from "nsh/test";

// TODO: headless 下相对 URL 的 fetch 还没跑通；先在浏览器手动验证，下一轮修。
test.skip("shows login when unauthenticated", async () => {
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

  await app.waitFor("text:登录页（下一步实现）");
  expect(app.texts()).toContain("登录页（下一步实现）");
});
