<script lang="ts" setup>
import {
  Server,
  Code2,
  Copy,
  Check,
  ArrowUpRight,
  Terminal,
  Globe,
} from "lucide-vue-next";

definePageMeta({
  layout: "default",
});

useHead({ title: "API 文档" });

const copied = ref<string | null>(null);

const copyCode = (id: string, text: string) => {
  navigator.clipboard.writeText(text);
  copied.value = id;
  setTimeout(() => {
    copied.value = null;
  }, 2000);
};

const endpoints = [
  {
    method: "GET",
    path: "/api/servers",
    title: "获取服务器列表",
    description: "获取已审核通过的服务器列表，支持分页、筛选和排序。",
    query: [
      {
        name: "page",
        type: "number",
        default: "1",
        description: "页码",
      },
      {
        name: "pageSize",
        type: "number",
        default: "20",
        description: "每页数量",
      },
      {
        name: "sortBy",
        type: "string",
        default: "created_at",
        description: "排序字段",
      },
      {
        name: "sortOrder",
        type: "string",
        default: "desc",
        description: "排序方向：asc / desc",
      },
      {
        name: "serverType",
        type: "string",
        default: "-",
        description:
          "服务器类型：java / bedrock / geyser",
      },
      {
        name: "version",
        type: "string",
        default: "-",
        description: "游戏版本，如 1.21",
      },
      {
        name: "tag",
        type: "string",
        default: "-",
        description: "标签筛选",
      },
      {
        name: "authentication",
        type: "string",
        default: "-",
        description: "认证方式：online / offline / yggdrasil / oauth",
      },
      {
        name: "search",
        type: "string",
        default: "-",
        description: "搜索关键词（匹配名称和描述）",
      },
    ],
    example: "/api/servers?page=1&pageSize=10&serverType=survival&sortBy=created_at&sortOrder=desc",
    response: `{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "服务器名称",
      "description": "服务器描述",
      "ip": "play.example.com",
      "port": 25565,
      "version": ["1.21"],
      "type": "survival",
      "authentication": "online",
      "tags": ["生存", "纯净"],
      "icon": "https://example.com/icon.png",
      "gallery": ["https://example.com/1.jpg"],
      "banner": "https://example.com/banner.png",
      "website": "https://example.com",
      "isMember": false,
      "isFeatured": false,
      "featuredUntil": null,
      "stats": {
        "views": 100,
        "favorites": 10,
        "votes": 5
      },
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 42,
    "totalPages": 3
  }
}`,
  },
  {
    method: "GET",
    path: "/api/servers/:id",
    title: "获取服务器详情",
    description:
      "获取单个服务器的详细信息，包括统计数据、投票详情和最新评论。每次访问会记录一次浏览。",
    params: [
      {
        name: "id",
        type: "uuid",
        description: "服务器唯一标识符",
      },
    ],
    example: "/api/servers/550e8400-e29b-41d4-a716-446655440000",
    response: `{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "服务器名称",
    "description": "服务器描述内容...",
    "ip": "play.example.com",
    "port": 25565,
    "version": ["1.21", "1.20.4"],
    "type": "survival",
    "authentication": "online",
    "tags": ["生存", "纯净", "PVP"],
    "icon": "https://example.com/icon.png",
    "gallery": ["https://example.com/1.jpg"],
    "banner": "https://example.com/banner.png",
    "website": "https://example.com",
    "isMember": false,
    "isFeatured": true,
    "featuredUntil": "2025-12-31T23:59:59Z",
    "ownerId": "user-uuid",
    "stats": {
      "views": 1000,
      "favorites": 50,
      "votes": {
        "total": 40,
        "up": 35,
        "down": 5,
        "score": 30
      }
    },
    "comments": [
      {
        "id": "comment-id",
        "content": "很好的服务器！",
        "createdAt": "2025-01-01T00:00:00Z",
        "user": {
          "id": "user-id",
          "username": "玩家名",
          "avatar": "https://..."
        }
      }
    ],
    "createdAt": "2025-01-01T00:00:00Z",
    "updatedAt": "2025-03-01T12:00:00Z"
  }
}`,
  },
];

const fields = [
  { name: "id", type: "string (uuid)", description: "服务器唯一标识" },
  { name: "name", type: "string", description: "服务器名称" },
  { name: "description", type: "string", description: "服务器描述" },
  { name: "ip", type: "string", description: "服务器 IP 地址或域名" },
  { name: "port", type: "number", description: "服务器端口 (1-65535)" },
  { name: "version", type: "string[]", description: "支持的 Minecraft 版本列表" },
  { name: "type", type: "string", description: "服务器类型" },
  { name: "authentication", type: "string", description: "认证方式" },
  { name: "tags", type: "string[]", description: "标签列表" },
  { name: "icon", type: "string | null", description: "图标 URL (64x64)" },
  { name: "gallery", type: "string[]", description: "截图 URL 列表" },
  { name: "banner", type: "string | null", description: "横幅 URL (468x60)" },
  { name: "website", type: "string | null", description: "官方网站 URL" },
  { name: "isMember", type: "boolean", description: "是否为成员服务器" },
  { name: "isFeatured", type: "boolean", description: "是否被精选" },
  { name: "featuredUntil", type: "string | null", description: "精选到期时间" },
  {
    name: "ownerId",
    type: "string (uuid)",
    description: "服务器所有者 ID（仅详情接口）",
  },
  {
    name: "stats",
    type: "object",
    description: "统计数据（views, favorites, votes）",
  },
  {
    name: "comments",
    type: "object[]",
    description: "评论列表（仅详情接口）",
  },
  { name: "createdAt", type: "string (ISO 8601)", description: "创建时间" },
  { name: "updatedAt", type: "string (ISO 8601)", description: "最后更新时间" },
];

const statusCodes = [
  { code: 200, text: "成功 — 返回请求的数据" },
  { code: 404, text: "未找到 — 服务器不存在或未通过审核" },
  { code: 429, text: "请求过多 — 超出频率限制" },
  { code: 500, text: "服务器错误 — 内部错误，请稍后重试" },
];
</script>

<template>
  <div class="space-y-8 py-2">
    <section
      class="hero-grid glass-panel relative overflow-hidden rounded-[2rem] border-0 px-6 py-8 md:px-8"
    >
      <div
        class="absolute right-0 top-0 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl"
      />
      <div
        class="absolute bottom-0 left-1/3 h-32 w-32 rounded-full bg-emerald-500/8 blur-2xl"
      />
      <div class="relative space-y-4">
        <Badge variant="outline" class="rounded-full px-3 py-1">
          <Code2 class="size-3.5" />
          API v1
        </Badge>
        <div class="space-y-3">
          <h1 class="text-3xl font-semibold tracking-tight md:text-4xl">
            API 文档
          </h1>
          <p class="max-w-2xl text-muted-foreground">
            MSCPO 服务器列表 API，用于获取已审核通过的 Minecraft
            服务器信息。所有接口均为只读，无需认证。
          </p>
        </div>
      </div>
    </section>

    <Card class="glass-panel border-0 shadow-none">
      <CardHeader>
        <CardTitle class="flex items-center gap-2 text-lg">
          <Terminal class="size-5" />
          接口列表
        </CardTitle>
        <CardDescription>
          支持 CORS 跨域访问，所有接口返回 JSON 格式数据。
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-8">
        <div
          v-for="(ep, i) in endpoints"
          :key="ep.path"
          class="space-y-4"
          :class="{ 'pt-8 border-t': i > 0 }"
        >
          <div>
            <div class="flex items-center gap-2 mb-2">
              <Badge
                :class="
                  ep.method === 'GET'
                    ? 'bg-emerald-600 text-white hover:bg-emerald-600/90'
                    : 'bg-blue-600 text-white'
                "
                class="font-mono text-xs"
              >
                {{ ep.method }}
              </Badge>
              <code class="font-mono text-sm">{{ ep.path }}</code>
            </div>
            <h3 class="text-base font-semibold">{{ ep.title }}</h3>
            <p class="text-sm text-muted-foreground mt-1">
              {{ ep.description }}
            </p>
          </div>

          <div v-if="ep.params?.length" class="space-y-2">
            <h4 class="text-sm font-medium">路径参数</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>参数</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>描述</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="p in ep.params" :key="p.name">
                  <TableCell>
                    <code class="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">{{
                      p.name
                    }}</code>
                  </TableCell>
                  <TableCell class="text-sm text-muted-foreground">
                    {{ p.type }}
                  </TableCell>
                  <TableCell class="text-sm">{{ p.description }}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div v-if="ep.query?.length" class="space-y-2">
            <h4 class="text-sm font-medium">查询参数</h4>
            <div class="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>参数</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>默认值</TableHead>
                    <TableHead>描述</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-for="p in ep.query" :key="p.name">
                    <TableCell>
                      <code
                        class="bg-muted px-1.5 py-0.5 rounded text-xs font-mono"
                        >{{ p.name }}</code
                      >
                    </TableCell>
                    <TableCell class="text-sm text-muted-foreground">
                      {{ p.type }}
                    </TableCell>
                    <TableCell class="text-sm text-muted-foreground">
                      {{ p.default }}
                    </TableCell>
                    <TableCell class="text-sm">{{ p.description }}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-medium">示例请求</h4>
              <Button
                variant="ghost"
                size="sm"
                class="h-7 gap-1 text-xs"
                @click="copyCode(ep.path, ep.example)"
              >
                <Copy v-if="copied !== ep.path" class="size-3" />
                <Check v-else class="size-3 text-emerald-500" />
                {{ copied === ep.path ? "已复制" : "复制" }}
              </Button>
            </div>
            <div
              class="relative rounded-lg border bg-muted/30 font-mono text-xs overflow-x-auto"
            >
              <pre
                class="p-4 text-foreground/80"
              ><span class="text-emerald-600 dark:text-emerald-400">{{ ep.method }}</span> {{ ep.example }}</pre>
            </div>
          </div>

          <div class="space-y-2">
            <h4 class="text-sm font-medium">响应示例</h4>
            <div class="relative rounded-lg border bg-muted/30 font-mono text-xs overflow-x-auto">
              <pre class="p-4 text-foreground/80">{{ ep.response }}</pre>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="glass-panel border-0 shadow-none">
      <CardHeader>
        <CardTitle class="flex items-center gap-2 text-lg">
          <Server class="size-5" />
          响应字段说明
        </CardTitle>
        <CardDescription>
          服务器对象中包含的字段及其含义。
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>字段</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>描述</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="f in fields" :key="f.name">
                <TableCell>
                  <code
                    class="bg-muted px-1.5 py-0.5 rounded text-xs font-mono"
                    >{{ f.name }}</code
                  >
                </TableCell>
                <TableCell class="text-sm text-muted-foreground">
                  {{ f.type }}
                </TableCell>
                <TableCell class="text-sm">{{ f.description }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>

    <Card class="glass-panel border-0 shadow-none">
      <CardHeader>
        <CardTitle class="flex items-center gap-2 text-lg">
          <ArrowUpRight class="size-5" />
          状态码
        </CardTitle>
        <CardDescription>API 可能返回的 HTTP 状态码。</CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-3">
          <div
            v-for="s in statusCodes"
            :key="s.code"
            class="flex items-start gap-3"
          >
            <Badge
              variant="outline"
              class="font-mono text-xs shrink-0 mt-0.5"
            >
              {{ s.code }}
            </Badge>
            <span class="text-sm">{{ s.text }}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
