<script setup lang="ts">
import type { SidebarProps } from "@/components/ui/sidebar";

import { House, Server, List } from "lucide-vue-next";
import NavMain from "@/components/NavMain.vue";
import NavUser from "@/components/NavUser.vue";
import ProjectSwitcher from "@/components/ProjectSwitcher.vue";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

import MSCPOIcon from "@/assets/logo.webp";

const projects = [
  {
    name: "MSCPO",
    route: "/",
    logo: MSCPOIcon,
  },
];

type NavItem = {
  title: string;
  url: string;
  icon: any;
  items?: NavItem[];
};

const projectNavItems: { [key: string]: NavItem[] } = {
  "/": [
    {
      title: "Dashboard",
      url: "/",
      icon: House,
    },
    {
      title: "Servers",
      url: "/servers",
      icon: Server,
      items: [
        {
          title: "Server Lists",
          url: "/servers",
          icon: List,
        },
      ],
    },
  ],
};

const route = useRoute();

const currentNavItems = computed(() => {
  const matchedKey = Object.keys(projectNavItems)
    .filter((key) => route.path.startsWith(key))
    .sort((a, b) => b.length - a.length)[0]; // 取最长匹配

  return projectNavItems[matchedKey];
});
</script>

<template>
  <Sidebar variant="inset">
    <SidebarHeader>
      <ProjectSwitcher :projects="projects" />
    </SidebarHeader>
    <SidebarContent>
      <NavMain :items="currentNavItems || []" />
    </SidebarContent>
    <SidebarFooter>
      <div class="text-sm text-center text-muted-foreground">
        <span
          >本平台由<a href="https://www.github.com/AlmexnStudio">AlmexnStudio</a
          >开发</span
        >
        <br />
        <span
          >Copyright © 2024-{{ new Date().getFullYear() }} MSCPO All Rights
          Reserved</span
        >
      </div>
      <NavUser />
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
