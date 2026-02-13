// server/api/servers/versions.get.ts
import { serverSupabaseClient } from "#supabase/server";

export default defineEventHandler(async (event) => {
  try {
    const client = await serverSupabaseClient(event);

    const { data, error } = await client
      .from("servers")
      .select("version")
      .eq("status", "approved")
      .not("version", "is", null);

    if (error) throw error;

    // 统计版本数量
    const versionCount: Record<string, number> = {};
    data?.forEach((server) => {
      const version = server.version || "未知";
      versionCount[version] = (versionCount[version] || 0) + 1;
    });

    // 排序并格式化
    const versions = Object.entries(versionCount)
      .map(([version, count]) => ({ version, count }))
      .sort((a, b) => {
        // 尝试按版本号排序
        const aVer = a.version.replace(/[^\d.]/g, "");
        const bVer = b.version.replace(/[^\d.]/g, "");
        if (aVer && bVer) {
          return bVer.localeCompare(aVer, undefined, { numeric: true });
        }
        return b.count - a.count;
      });

    return {
      success: true,
      data: versions,
    };
  } catch (error: any) {
    console.error("获取服务器版本失败:", error);

    return {
      success: false,
      error: error.message || "获取服务器版本失败",
      data: [],
    };
  }
});
