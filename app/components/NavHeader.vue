<template>
  <div class="flex items-center gap-3">
    <router-link
      to="/"
      class="group flex min-w-0 items-center gap-3 pr-2 transition-colors hover:border-border/60"
    >
      <img
        src="/assets/MSCPOLogo_Dark_ByZUYStudio.png"
        alt="MSCPO Logo"
        class="block h-10 w-auto object-contain dark:hidden"
      />
      <img
        src="/assets/MSCPOLogo_Light_ByZUYStudio.png"
        alt="MSCPO Logo"
        class="hidden h-10 w-auto object-contain dark:block"
      />
    </router-link>
  </div>
</template>
