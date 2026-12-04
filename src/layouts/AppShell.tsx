import { signal, View } from "nsh";
import { createNavStack, type NavStackState } from "nsh/base";

import { Routes } from "../components/Routes";
import { Sidebar } from "../components/Sidebar";
import { TopBar } from "../components/TopBar";
import { groupForRoute } from "../router/navigation";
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

function currentGroupLabel(nav: NavStackState<Route>): string | undefined {
  const routes = nav.routes();
  const top = routes[routes.length - 1];
  return groupForRoute(top)?.label;
}

function activeSection(nav: NavStackState<Route>): Route["name"] {
  const routes = nav.routes();
  const top = routes[routes.length - 1];
  return top?.name ?? "applications";
}

export function AppShell() {
  const nav = createNavStack<Route>(createInitialRoutes());
  const signingOut = signal(false);
  const currentUser = () => auth.currentUser();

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

  function openAccount() {
    const routes = nav.routes();
    const top = routes[routes.length - 1];
    if (top?.name === "account") {
      return;
    }
    nav.push({ name: "account" });
  }

  return (
    <View class="flex-1 flex-row bg-background">
      <Sidebar
        active={activeSection(nav)}
        user={currentUser}
        signingOut={signingOut()}
        onNavigate={(route) => nav.setRoutes([route])}
        onOpenAccount={openAccount}
        onSignOut={signOut}
      />

      <View class="flex-1">
        <TopBar
          title={currentTitle(nav)}
          groupLabel={currentGroupLabel(nav)}
          canGoBack={nav.routes().length > 1}
          onBack={() => nav.pop()}
        />

        <Routes nav={nav} />
      </View>
    </View>
  );
}
