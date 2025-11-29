<template>
  <Body class="bg-background overscroll-none font-sans antialiased w-screen">
    <NuxtLayout>
      <KeepAlive>
        <NuxtPage />
      </KeepAlive>
    </NuxtLayout>

    <Toaster position="top-right" richColors />
  </Body>
</template>

<script setup lang="ts">
import "vue-sonner/style.css";
</script>
