<template>
  <div class="flex min-h-dvh flex-col">
    <header class="flex h-14 items-center justify-between gap-3 px-4 md:h-16 md:px-8">
      <brand-mark />
      <div class="flex items-center gap-2">
        <VLangSwitcher />
        <VThemeSwitcher />
      </div>
    </header>
    <main class="grid flex-1 place-items-center px-4 py-8">
      <slot />
    </main>
  </div>
</template>
