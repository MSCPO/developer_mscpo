<script setup lang="ts">
import { Menu } from "lucide-vue-next";
import { ref } from "vue";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const colorMode = useColorMode();
</script>

<template>
  <div class="flex items-center gap-4">
    <!-- Logo -->
    <router-link to="/" class="flex items-center gap-2">
      <img
        src="/assets/MSCPOLogo_Dark_ByZUYStudio.png"
        alt="AlmexnDeveloper Logo"
        class="block dark:hidden h-10 w-auto object-contain"
      />
      <img
        src="/assets/MSCPOLogo_Light_ByZUYStudio.png"
        alt="AlmexnDeveloper Logo"
        class="hidden dark:block h-10 w-auto object-contain"
      />
    </router-link>
  </div>
</template>
