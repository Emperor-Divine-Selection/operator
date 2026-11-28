import { mount, Text, View } from "nsh";

import type { OperatorMe } from "./src/api/types";
import { auth } from "./src/stores/auth";

function Splash() {
  return (
    <View class="flex-1 items-center justify-center bg-background">
      <Text class="text-muted-foreground">正在连接运营终端…</Text>
    </View>
  );
}

function ErrorScreen(props: { onRetry: () => void }) {
  return (
    <View class="flex-1 items-center justify-center gap-4 bg-background">
      <Text class="text-foreground">无法连接运营服务</Text>
      <View
        role="button"
        onPress={props.onRetry}
        class="rounded-(--radius) bg-primary px-4 py-2 active:bg-primary/90"
      >
        <Text class="text-primary-foreground">重试</Text>
      </View>
    </View>
  );
}

function LoginPlaceholder() {
  return (
    <View class="flex-1 items-center justify-center bg-background">
      <Text class="text-foreground">登录页（下一步实现）</Text>
    </View>
  );
}

function AppShellPlaceholder(props: { user: OperatorMe }) {
  return (
    <View class="flex-1 gap-2 bg-background p-8">
      <Text class="text-foreground">已登录：{props.user.username}</Text>
      <Text class="text-muted-foreground">运营端外壳（下一步实现）</Text>
    </View>
  );
}

function App() {
  const me = auth.me;
  const user = me();

  if (me.loading()) {
    return <Splash />;
  }

  if (me.error()) {
    return <ErrorScreen onRetry={() => me.refetch()} />;
  }

  if (user === undefined) {
    return <Splash />;
  }

  if (user === null) {
    return <LoginPlaceholder />;
  }

  return <AppShellPlaceholder user={user} />;
}

mount(App);
