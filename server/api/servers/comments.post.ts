// server/api/servers/[id]/comments.post.ts
import { serverSupabaseClient, serverSupabaseUser } from "#supabase/server";

export default defineEventHandler(async (event) => {
  try {
    const user = await serverSupabaseUser(event);
    if (!user) {
      return {
        success: false,
        error: "请先登录",
      };
    }

    const id = getRouterParam(event, "id");
    const client = await serverSupabaseClient(event);
    const body = await readBody(event);

    if (!body.content?.trim()) {
      return {
        success: false,
        error: "评论内容不能为空",
      };
    }

    if (body.content.length > 500) {
      return {
        success: false,
        error: "评论内容不能超过500字",
      };
    }

    // 检查服务器是否存在且已通过审核
    const { data: server, error: serverError } = await client
      .from("servers")
      .select("id")
      .eq("id", id)
      .eq("status", "approved")
      .single();

    if (serverError || !server) {
      return {
        success: false,
        error: "服务器不存在或未通过审核",
      };
    }

    // 检查用户是否已经评论过（防止刷屏）
    const { count } = await client
      .from("server_comments")
      .select("*", { count: "exact", head: true })
      .eq("server_id", id)
      .eq("user_id", user.id)
      .gte("created_at", new Date(Date.now() - 60 * 1000).toISOString());

    if (count && count >= 3) {
      return {
        success: false,
        error: "评论过于频繁，请稍后再试",
      };
    }

    const { data, error } = await client
      .from("server_comments")
      .insert({
        server_id: id,
        user_id: user.id,
        content: body.content.trim(),
      })
      .select()
      .single();

    if (error) throw error;

    // 获取用户信息
    const { data: commentWithUser } = await client
      .from("server_comments_detail")
      .select("*")
      .eq("id", data.id)
      .single();

    return {
      success: true,
      data: commentWithUser,
      message: "评论发表成功",
    };
  } catch (error: any) {
    console.error("发表评论失败:", error);
    return {
      success: false,
      error: error.message || "发表评论失败",
    };
  }
});
