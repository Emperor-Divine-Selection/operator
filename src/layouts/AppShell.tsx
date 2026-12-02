import { signal, View } from "nsh";
import { createNavStack, type NavStackState } from "nsh/base";

import type { OperatorMe } from "../api/types";
import { Routes } from "../components/Routes";
import { Sidebar } from "../components/Sidebar";
import { TopBar } from "../components/TopBar";
import {
  createInitialRoutes,
  routeTitle,
  type Route,
} from "../router/routes";
import { auth } from "../stores/auth";

function currentTitle(nav: NavStackState<Route>): string {
  const routes = nav.routes();
  const top = routes[routes.length - 1];
  return top ? routeTitle(top) : "";
}

function activeSection(nav: NavStackState<Route>): "applications" | "activation" {
  const routes = nav.routes();
  const top = routes[routes.length - 1];
  return top?.name === "activation" ? "activation" : "applications";
}

export function AppShell(props: { user: OperatorMe }) {
  const nav = createNavStack<Route>(createInitialRoutes());
  const signingOut = signal(false);

  async function signOut() {
    if (signingOut()) {
      return;
    }

    signingOut.set(true);
    try {
      await auth.signOut();
    } finally {
      signingOut.set(false);
    }
  }

  return (
    <View class="flex-1 flex-row bg-background">
      <Sidebar
        active={activeSection(nav)}
        onNavigate={(target) => nav.setRoutes([{ name: target }])}
      />

      <View class="flex-1">
        <TopBar
          title={currentTitle(nav)}
          canGoBack={nav.routes().length > 1}
          onBack={() => nav.pop()}
          user={props.user}
          signingOut={signingOut()}
          onSignOut={signOut}
        />

        <Routes nav={nav} />
      </View>
    </View>
  );
}
