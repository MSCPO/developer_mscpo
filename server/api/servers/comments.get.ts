// server/api/servers/[id]/comments.get.ts
import { serverSupabaseClient } from "#supabase/server";

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, "id");
    const client = await serverSupabaseClient(event);
    const query = getQuery(event);

    const page = Number(query.page) || 1;
    const pageSize = Number(query.pageSize) || 20;
    const offset = (page - 1) * pageSize;

    const { data, error, count } = await client
      .from("server_comments_detail")
      .select("*", { count: "exact" })
      .eq("server_id", id)
      .eq("is_hidden", false)
      .order("created_at", { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (error) throw error;

    return {
      success: true,
      data: data || [],
      pagination: {
        page,
        pageSize,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / pageSize),
      },
    };
  } catch (error: any) {
    console.error("获取评论失败:", error);
    return {
      success: false,
      error: error.message || "获取评论失败",
      data: [],
    };
  }
});
