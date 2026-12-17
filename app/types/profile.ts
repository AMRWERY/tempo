export interface UserProfile {
  /** display name; empty when the user never set one */
  name: string;
  /** public URL of the profile picture, if any */
  avatarUrl: string | null;
}

export type AvatarProblem = "type" | "size" | "read";
