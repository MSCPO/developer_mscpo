// server/api/servers/authentications.get.ts
import { serverSupabaseClient } from "#supabase/server";

export default defineEventHandler(async (event) => {
  try {
    const client = await serverSupabaseClient(event);

    const { data, error } = await client
      .from("servers")
      .select("authentication")
      .eq("status", "approved");

    if (error) throw error;

    const authCount: Record<string, number> = {
      online: 0,
      offline: 0,
      yggdrasil: 0,
      oauth: 0,
    };

    data?.forEach((server) => {
      const auth = server.authentication || "offline";
      if (auth in authCount) {
        authCount[auth]++;
      }
    });

    const authenticationTypes = [
      {
        value: "online",
        label: "正版登录",
        icon: "🔐",
        description: "仅允许正版玩家进入",
        count: authCount.online,
      },
      {
        value: "offline",
        label: "离线登录",
        icon: "🔓",
        description: "允许非正版玩家进入",
        count: authCount.offline,
      },
      {
        value: "yggdrasil",
        label: "外置登录",
        icon: "🔑",
        description: "支持外置认证系统",
        count: authCount.yggdrasil,
      },
      {
        value: "oauth",
        label: "第三方登录",
        icon: "🌐",
        description: "支持OAuth第三方认证",
        count: authCount.oauth,
      },
    ];

    return {
      success: true,
      data: authenticationTypes,
    };
  } catch (error: any) {
    console.error("获取认证方式失败:", error);
    return {
      success: false,
      error: error.message || "获取认证方式失败",
      data: [],
    };
  }
});
