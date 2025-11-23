import React, { createContext, useContext, useEffect, useState } from 'react';
// import { routes, hasAccess } from "@/state/routes";

interface AppContextInterface {
  openDrawer?: any;
  setOpenDrawer?: any;
  userState?: any;
  firebaseUserState?: any;
  userDispatch?: any;
  routesAllowed?: any;
}
const AppContext = createContext<AppContextInterface>({});

export function AppWrapper({ children }: any) {
  const [userState, userStateUpdate] = useState<any>(false);
  const [firebaseUserState, firebaseUserStateUpdate] = useState<any>(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [routesAllowed] = useState<string[]>([
    '/crm',
    '/crm/buyers',
    '/crm/orders',
    '/crm/buyers/calldetails/',
    '/crm/buyers/dailytasks',
    '/crm/buyers/fullcloserform/',
    '/crm/buyers/minicloserslist',
    '/crm/buyers/createlead',
    '/crm/buyers/myleads',
  ]);

  const userDispatch = (state: any, apiState: any) => {
    localStorage.setItem('bizupUserInfo', JSON.stringify(state));
    localStorage.setItem('bizupAPIUserInfo', JSON.stringify(apiState));
    userStateUpdate(apiState);
    firebaseUserStateUpdate(state);

    // HANDLING ROUTES - PERMISSION BASED
    // const userPermissions = apiState?.fo || [];
    // const userPermissions = ["editor_catalog"];
    // const userRoutes: string[] = [];
    // for (const ind of Object.keys(routes)) {
    //   const route = routes[ind];
    //   if (hasAccess(route["roles"], userPermissions) && route["path"]) {
    //     userRoutes.push(route["path"]);
    //   }
    // }

    // setRoutesAllowed(userRoutes);
  };
  const state = {
    userState,
    firebaseUserState,
    userDispatch,
    routesAllowed,
    openDrawer,
    setOpenDrawer,
  };
  useEffect(() => {
    async function getAdditionalUserDetails() {
      const user =
        (window &&
          localStorage.getItem('bizupUserInfo') !== null &&
          JSON.parse(localStorage.getItem('bizupUserInfo') || '')) ||
        false;
      const apiUser =
        (window &&
          localStorage.getItem('bizupAPIUserInfo') !== null &&
          JSON.parse(localStorage.getItem('bizupAPIUserInfo') || '')) ||
        false;

      console.log('User details:', user, apiUser);
      //   if (apiUser && typeof apiUser.followers === "undefined") {
      //     const userData = await getAuthUserDetails();
      //     apiUser.social_accounts = userData.social_accounts;
      //     apiUser.followers = userData.followers;
      //     apiUser.following = userData.following;
      //   }

      userDispatch(user, apiUser);
    }
    getAdditionalUserDetails();
  }, []);

  return <AppContext.Provider value={state}>{children}</AppContext.Provider>;
}
export function UserContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('userContext must be used within a Context Provider');
  }
  return context;
}
