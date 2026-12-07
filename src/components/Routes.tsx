import { effect, signal, View } from "nsh";
import { NavPage, NavStack, type NavStackState } from "nsh/base";

import type { MerchantApplication } from "../api/types";
import { Account } from "../pages/Account";
import { Activation } from "../pages/Activation";
import { ApplicationDetail } from "../pages/ApplicationDetail";
import { Applications } from "../pages/Applications";
import { Attributes } from "../pages/Attributes";
import { Audit } from "../pages/Audit";
import { Brands } from "../pages/Brands";
import { Categories } from "../pages/Categories";
import { Merchants } from "../pages/Merchants";
import { OperatorAccounts } from "../pages/OperatorAccounts";
import { Products } from "../pages/Products";
import { Roles } from "../pages/Roles";
import { Shops } from "../pages/Shops";
import { Specs } from "../pages/Specs";
import type { Route } from "../router/routes";

export function Routes(props: { nav: NavStackState<Route> }) {
  const refreshKey = signal(0);
  const selected = signal<MerchantApplication | null>(null);

  effect(() => {
    const routes = props.nav.routes();
    const top = routes[routes.length - 1];
    if (top?.name !== "applications") {
      selected.set(null);
    }
  });

  return (
    <View class="relative flex-1">
      <NavStack state={props.nav} class="flex-1">
        {(route) => {
          if (route.name === "applications") {
            return (
              <NavPage class="flex-1" animation="none">
                <Applications
                  refreshKey={refreshKey}
                  onOpen={(application) => selected.set(application)}
                />
              </NavPage>
            );
          }

          if (route.name === "activation") {
            return (
              <NavPage class="flex-1" animation="none">
                <Activation />
              </NavPage>
            );
          }

          if (route.name === "merchants") {
            return (
              <NavPage class="flex-1" animation="none">
                <Merchants />
              </NavPage>
            );
          }

          if (route.name === "shops") {
            return (
              <NavPage class="flex-1" animation="none">
                <Shops />
              </NavPage>
            );
          }

          if (route.name === "categories") {
            return (
              <NavPage class="flex-1" animation="none">
                <Categories />
              </NavPage>
            );
          }

          if (route.name === "brands") {
            return (
              <NavPage class="flex-1" animation="none">
                <Brands />
              </NavPage>
            );
          }

          if (route.name === "specs") {
            return (
              <NavPage class="flex-1" animation="none">
                <Specs />
              </NavPage>
            );
          }

          if (route.name === "products") {
            return (
              <NavPage class="flex-1" animation="none">
                <Products />
              </NavPage>
            );
          }

          if (route.name === "attributes") {
            return (
              <NavPage class="flex-1" animation="none">
                <Attributes />
              </NavPage>
            );
          }

          if (route.name === "roles") {
            return (
              <NavPage class="flex-1" animation="none">
                <Roles />
              </NavPage>
            );
          }

          if (route.name === "operators") {
            return (
              <NavPage class="flex-1" animation="none">
                <OperatorAccounts />
              </NavPage>
            );
          }

          if (route.name === "audit") {
            return (
              <NavPage class="flex-1" animation="none">
                <Audit />
              </NavPage>
            );
          }

          return (
            <NavPage class="flex-1" animation="none">
              <Account />
            </NavPage>
          );
        }}
      </NavStack>

      {() => {
        const application = selected();
        if (application === null) {
          return null;
        }

        return (
          <ApplicationDetail
            application={application}
            onClose={() => selected.set(null)}
            onReviewed={() => {
              refreshKey.update((value) => value + 1);
              selected.set(null);
            }}
          />
        );
      }}
    </View>
  );
}
