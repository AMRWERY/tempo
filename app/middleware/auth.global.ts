/** Every page except the login page and the Google return page needs a signed-in user. */
export default defineNuxtRouteMiddleware((to) => {
  const user = useSupabaseUser();
  const localePath = useLocalePath();
  const name = useRouteBaseName()(to);
  const onLogin = name === "login";
  // the Google return page finishes the sign-in itself, so it must stay reachable without a session
  const isPublic = onLogin || name === "auth-callback";

  if (!user.value && !isPublic) return navigateTo(localePath("login"));
  if (user.value && onLogin) return navigateTo(localePath("overtime"));
});
