<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset class="">
      <header
        class="sticky inset-x-0 top-0 isolate z-10 flex shrink-0 items-center gap-2 pt-2"
      >
        <div
          class="flex h-14 w-full items-center gap-2 px-4 mx-4 bg-background rounded-xl border md:border-0"
        >
          <SidebarTrigger class="-ml-1.5" />
          <Separator
            orientation="vertical"
            class="mr-2 data-[orientation=vertical]:h-4"
          />
          <NavHeader />
          <div class="ml-auto flex items-center gap-2">
            <ModeSelector />
          </div>
        </div>
      </header>
      <main class="flex flex-1 flex-col gap-4 p-4 pt-2">
        <div class="grid auto-rows-min gap-4">
          <slot />
        </div>
      </main>
    </SidebarInset>
  </SidebarProvider>
</template>
