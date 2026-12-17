/** Browser-only types (they need the DOM lib, so they live in the app, not in shared/). */
export interface ViewTransitionHandle {
  ready: Promise<void>;
  finished: Promise<void>;
}

export type DocumentWithViewTransition = Document & {
  startViewTransition?: (update: () => Promise<unknown> | unknown) => ViewTransitionHandle;
};
