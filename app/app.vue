<template>
  <Body
    class="bg-background max-w-lvw overflow-x-hidden overscroll-none font-sans antialiased w-screen"
  >
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <Toaster position="top-right" richColors />
  </Body>
</template>

<script setup lang="ts">
import "vue-sonner/style.css";
</script>
