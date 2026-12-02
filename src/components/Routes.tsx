import { signal } from "nsh";
import { NavPage, NavStack, type NavStackState } from "nsh/base";

import { Activation } from "../pages/Activation";
import { ApplicationDetail } from "../pages/ApplicationDetail";
import { Applications } from "../pages/Applications";
import type { Route } from "../router/routes";

export function Routes(props: { nav: NavStackState<Route> }) {
  const refreshKey = signal(0);

  return (
    <NavStack state={props.nav} class="flex-1">
      {(route) => {
        if (route.name === "applications") {
          return (
            <NavPage class="flex-1">
              <Applications
                refreshKey={refreshKey}
                onOpen={(application) =>
                  props.nav.push({ name: "application", application })
                }
              />
            </NavPage>
          );
        }

        if (route.name === "activation") {
          return (
            <NavPage class="flex-1">
              <Activation />
            </NavPage>
          );
        }

        return (
          <NavPage class="flex-1">
            <ApplicationDetail
              application={route.application}
              onReviewed={() => {
                refreshKey.update((value) => value + 1);
                props.nav.pop();
              }}
            />
          </NavPage>
        );
      }}
    </NavStack>
  );
}
