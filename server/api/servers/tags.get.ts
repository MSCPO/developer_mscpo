// server/api/servers/tags.get.ts
import { serverSupabaseClient } from "#supabase/server";

export default defineEventHandler(async (event) => {
  try {
    const client = await serverSupabaseClient(event);

    // 获取所有已通过服务器的标签
    const { data: servers, error: serversError } = await client
      .from("servers")
      .select("tags")
      .eq("status", "approved")
      .not("tags", "is", null);

    if (serversError) throw serversError;

    // 统计标签使用次数
    const tagCount: Record<string, number> = {};
    servers?.forEach((server) => {
      if (Array.isArray(server.tags)) {
        server.tags.forEach((tag: string) => {
          tagCount[tag] = (tagCount[tag] || 0) + 1;
        });
      }
    });

    // 如果没有标签数据，返回空数组
    if (Object.keys(tagCount).length === 0) {
      return {
        success: true,
        data: [],
      };
    }

    // 获取标签详细信息
    const { data: tagDetails, error: tagsError } = await client
      .from("server_tags")
      .select("*")
      .in("name", Object.keys(tagCount));

    if (tagsError) throw tagsError;

    // 合并数据
    const tags = (tagDetails || []).map((tag) => ({
      id: tag.id,
      name: tag.name,
      description: tag.description || "",
      color: tag.color || "#3B82F6",
      icon: tag.icon || "tag",
      count: tagCount[tag.name] || 0,
    }));

    // 按使用次数排序
    tags.sort((a, b) => b.count - a.count);

    return {
      success: true,
      data: tags,
    };
  } catch (error: any) {
    console.error("获取服务器标签失败:", error);

    // 返回错误响应
    return {
      success: false,
      error: error.message || "获取服务器标签失败",
      data: [],
    };
  }
});
