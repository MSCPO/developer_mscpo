<script setup lang="ts">
import { ChevronRight, type LucideIcon } from "lucide-vue-next";
import { useRoute } from "#app";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

defineProps<{
  items: {
    title: string;
    url: string;
    icon?: LucideIcon;
    isActive?: boolean;
    items?: {
      title: string;
      url: string;
      icon?: LucideIcon;
    }[];
  }[];
}>();

const route = useRoute();

// 规范化路径（移除尾部斜杠，根路径除外）
const normalizePath = (path: string): string => {
  if (!path) return "";
  return path === "/" ? path : path.replace(/\/$/, "");
};

// 判断给定 URL 是否与当前路由匹配（精确匹配，忽略查询参数和 hash）
const isCurrentUrl = (url: string): boolean => {
  if (!url) return false;
  const normalizedUrl = normalizePath(url);
  const normalizedCurrentPath = normalizePath(route.path);
  return normalizedUrl === normalizedCurrentPath;
};
</script>

<template>
  <SidebarGroup>
    <SidebarMenu>
      <Collapsible
        v-for="item in items"
        :key="item.title"
        as-child
        :default-open="item.isActive"
        class="group/collapsible"
      >
        <!-- 带子菜单的项 -->
        <SidebarMenuItem v-if="item.items">
          <CollapsibleTrigger as-child>
            <SidebarMenuButton
              :is-active="isCurrentUrl(item.url)"
              :tooltip="item.title"
            >
              <component :is="item.icon" v-if="item.icon" />
              <span>{{ item.title }}</span>
              <ChevronRight
                class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
              />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              <SidebarMenuSubItem
                v-for="subItem in item.items"
                :key="subItem.title"
              >
                <SidebarMenuSubButton
                  as-child
                  :is-active="isCurrentUrl(subItem.url)"
                >
                  <router-link :to="subItem.url">
                    <component :is="subItem.icon" v-if="subItem.icon" />
                    <span>{{ subItem.title }}</span>
                  </router-link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>

        <!-- 无子菜单的项 -->
        <SidebarMenuItem v-else>
          <SidebarMenuButton as-child :is-active="isCurrentUrl(item.url)">
            <router-link :to="item.url">
              <component :is="item.icon" v-if="item.icon" />
              <span>{{ item.title }}</span>
            </router-link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </Collapsible>
    </SidebarMenu>
  </SidebarGroup>
</template>
