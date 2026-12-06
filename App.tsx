import { mount, Text, View } from "nsh";

import { ToastHost } from "./src/components/ToastHost";
import { AppShell } from "./src/layouts/AppShell";
import { ForcePasswordChange } from "./src/pages/ForcePasswordChange";
import { Login } from "./src/pages/Login";
import { auth } from "./src/stores/auth";
import { theme } from "./src/stores/theme";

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

function App() {
  void theme.init();

  return (
    <View class="flex-1">
      {() => {
        if (auth.me.error()) {
          return <ErrorScreen onRetry={() => auth.refresh()} />;
        }

        const state = auth.session();
        if (state === "loading") {
          return <Splash />;
        }
        if (state === "anonymous") {
          return <Login />;
        }

        if (state === "password-change") {
          return <ForcePasswordChange />;
        }

        return <AppShell />;
      }}

      <ToastHost />
    </View>
  );
}

mount(App);
