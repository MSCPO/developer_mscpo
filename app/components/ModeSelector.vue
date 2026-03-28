<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { onMounted, onUnmounted, ref } from "vue";

const colorMode = useColorMode();
const open = ref(false);

// 监听可能导致下拉菜单应该关闭的事件
const handlePageInteraction = () => {
  // 关闭下拉菜单
  open.value = false;
};

onMounted(() => {
  // 监听滚动事件 - 当页面滚动时关闭下拉菜单
  window.addEventListener("scroll", handlePageInteraction, { passive: true });

  // 监听触摸移动事件（移动端滚动/滑动）
  window.addEventListener("touchmove", handlePageInteraction, {
    passive: true,
  });

  // 监听窗口大小改变事件
  window.addEventListener("resize", handlePageInteraction);
});

onUnmounted(() => {
  window.removeEventListener("scroll", handlePageInteraction);
  window.removeEventListener("touchmove", handlePageInteraction);
  window.removeEventListener("resize", handlePageInteraction);
});
</script>

<template>
  <DropdownMenu v-model:open="open">
    <DropdownMenuTrigger as-child>
      <Button variant="outline" size="icon">
        <Icon
          icon="radix-icons:moon"
          class="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:rotate-90 dark:scale-0"
        />
        <Icon
          icon="radix-icons:sun"
          class="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
        />
        <span class="sr-only">切换主题</span>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem @click="colorMode.preference = 'light'">
        <Icon icon="radix-icons:sun" class="mr-2 h-4 w-4" />
        亮色
      </DropdownMenuItem>
      <DropdownMenuItem @click="colorMode.preference = 'dark'">
        <Icon icon="radix-icons:moon" class="mr-2 h-4 w-4" />
        暗色
      </DropdownMenuItem>
      <DropdownMenuItem @click="colorMode.preference = 'system'">
        <Icon icon="radix-icons:laptop" class="mr-2 h-4 w-4" />
        跟随系统
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
