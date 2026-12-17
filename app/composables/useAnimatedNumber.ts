/** Eases toward `source` whenever it changes (count up/down). Instant for reduced-motion users. */
export function useAnimatedNumber(source: MaybeRefOrGetter<number>, duration = 450) {
  const reduced = usePreferredReducedMotion();
  const eased = useTransition(computed(() => toValue(source)), {
    duration,
    transition: [0.2, 0, 0, 1],
    disabled: computed(() => reduced.value === "reduce"),
  });

  // The transition can start from 0 on the client while SSR already rendered the real value,
  // which causes a hydration text mismatch. Render the raw value until hydration is done.
  const hydrated = ref(false);
  onMounted(() => {
    hydrated.value = true;
  });

  return computed(() => (hydrated.value ? eased.value : toValue(source)));
}
