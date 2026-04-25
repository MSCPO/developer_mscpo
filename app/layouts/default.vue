<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset>
      <header
        class="sticky border-b border-primary inset-x-0 top-0 isolate z-20 flex shrink-0 items-center"
      >
        <div
          class="page-shell glass-panel flex h-16 w-full items-center gap-3 px-4 md:px-6"
        >
          <SidebarTrigger class="-ml-1" />
          <NavHeader />
          <div class="ml-auto flex items-center gap-2">
            <ModeSelector />
          </div>
        </div>
      </header>
      <main class="flex flex-1 flex-col px-3 pb-6 pt-4 md:px-5 md:pb-8">
        <div class="page-shell flex flex-1 flex-col gap-6">
          <slot />
        </div>
      </main>
    </SidebarInset>
  </SidebarProvider>
</template>
