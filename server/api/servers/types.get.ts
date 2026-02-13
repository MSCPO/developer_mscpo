// server/api/servers/types.get.ts
import { serverSupabaseClient } from "#supabase/server";

export default defineEventHandler(async (event) => {
  try {
    const client = await serverSupabaseClient(event);

    // 获取所有已通过服务器的类型
    const { data, error } = await client
      .from("servers")
      .select("server_type")
      .eq("status", "approved");

    if (error) throw error;

    // 统计各类型数量
    const typeCount: Record<string, number> = {
      survival: 0,
      creative: 0,
      rpg: 0,
      minigame: 0,
      skyblock: 0,
      modded: 0,
      bedrock: 0,
      other: 0,
    };

    data?.forEach((server) => {
      const type = server.server_type || "other";
      if (type in typeCount) {
        typeCount[type]++;
      } else {
        typeCount.other++;
      }
    });

    // 类型配置
    const serverTypes = [
      {
        value: "survival",
        label: "生存",
        icon: "🌲",
        count: typeCount.survival,
      },
      {
        value: "creative",
        label: "创造",
        icon: "🎨",
        count: typeCount.creative,
      },
      { value: "rpg", label: "RPG", icon: "⚔️", count: typeCount.rpg },
      {
        value: "minigame",
        label: "小游戏",
        icon: "🎮",
        count: typeCount.minigame,
      },
      {
        value: "skyblock",
        label: "空岛",
        icon: "🏝️",
        count: typeCount.skyblock,
      },
      { value: "modded", label: "模组", icon: "🔧", count: typeCount.modded },
      {
        value: "bedrock",
        label: "基岩版",
        icon: "📱",
        count: typeCount.bedrock,
      },
      { value: "other", label: "其他", icon: "❓", count: typeCount.other },
    ];

    return {
      success: true,
      data: serverTypes,
    };
  } catch (error: any) {
    console.error("获取服务器类型失败:", error);

    return {
      success: false,
      error: error.message || "获取服务器类型失败",
      data: [],
    };
  }
});
