/** Eases toward `source` whenever it changes (count up/down). Instant for reduced-motion users. */
export function useAnimatedNumber(source: MaybeRefOrGetter<number>, duration = 450) {
  const reduced = usePreferredReducedMotion();
  return useTransition(computed(() => toValue(source)), {
    duration,
    transition: [0.2, 0, 0, 1],
    disabled: computed(() => reduced.value === "reduce"),
  });
}
