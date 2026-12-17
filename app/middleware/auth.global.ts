/** Every page except the login page needs a signed-in user. */
export default defineNuxtRouteMiddleware((to) => {
  const user = useSupabaseUser();
  const localePath = useLocalePath();
  const onLogin = useRouteBaseName()(to) === "login";

  if (!user.value && !onLogin) return navigateTo(localePath("login"));
  if (user.value && onLogin) return navigateTo(localePath("overtime"));
});
