import type { UserProfile } from "~/types";
import { toSquareAvatar } from "~/utils/image";

/** Name and picture live in Supabase Auth (user metadata) and Storage. */
export const useProfileStore = defineStore("profile", () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();

  // Local overrides: session claims only refresh with the next token, so keep what we just saved.
  const nameOverride = ref<string | null>(null);
  const avatarOverride = ref<string | null | undefined>(undefined);

  const profile = computed<UserProfile>(() => {
    const meta = (user.value?.user_metadata ?? {}) as { full_name?: string; avatar_url?: string };
    return {
      name: nameOverride.value ?? meta.full_name ?? "",
      avatarUrl: avatarOverride.value === undefined ? (meta.avatar_url ?? null) : avatarOverride.value,
    };
  });
  const email = computed(() => user.value?.email ?? "");
  /** what to show where space is tight: the name, else the part of the email before @ */
  const displayName = computed(() => profile.value.name || email.value.split("@")[0] || "");

  async function updateName(name: string) {
    const { error } = await client.auth.updateUser({ data: { full_name: name.trim() } });
    if (error) throw error;
    nameOverride.value = name.trim();
  }

  async function uploadAvatar(file: File) {
    const uid = user.value?.sub;
    if (!uid) throw new Error("no user");
    const blob = await toSquareAvatar(file);
    const path = `${uid}/avatar.webp`;
    const up = await client.storage.from("avatars").upload(path, blob, { upsert: true, contentType: "image/webp", cacheControl: "3600" });
    if (up.error) throw up.error;
    // version in the URL so the new picture shows immediately instead of the cached one
    const url = `${client.storage.from("avatars").getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
    const { error } = await client.auth.updateUser({ data: { avatar_url: url } });
    if (error) throw error;
    avatarOverride.value = url;
  }

  async function removeAvatar() {
    const uid = user.value?.sub;
    if (uid) await client.storage.from("avatars").remove([`${uid}/avatar.webp`]);
    const { error } = await client.auth.updateUser({ data: { avatar_url: null } });
    if (error) throw error;
    avatarOverride.value = null;
  }

  function reset() {
    nameOverride.value = null;
    avatarOverride.value = undefined;
  }

  return { profile, email, displayName, updateName, uploadAvatar, removeAvatar, reset };
});
