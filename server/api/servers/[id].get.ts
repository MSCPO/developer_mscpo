// server/api/servers/[id].get.ts
import { serverSupabaseClient } from "#supabase/server";

export default defineEventHandler(async (event) => {
  try {
    setHeaders(event, {
      "Cache-Control": "public, max-age=30, s-maxage=60",
    });
    const id = getRouterParam(event, "id");
    const client = await serverSupabaseClient(event);

    const [
      { data: server, error },
      { data: votes },
      { data: comments },
    ] = await Promise.all([
      client
        .from("servers")
        .select(
          `
          id,
          name,
          description,
          ip_address,
          port,
          version,
          server_type,
          authentication,
          tags,
          icon_url,
          gallery,
          banner_url,
          website_url,
          is_member,
          is_featured,
          featured_until,
          owner_id,
          created_at,
          updated_at,
          server_views(count),
          server_favorites(count),
          server_votes(count)
        `,
        )
        .eq("id", id)
        .eq("status", "approved")
        .single(),
      client
        .from("server_votes")
        .select("vote_type")
        .eq("server_id", id),
      client
        .from("server_comments_detail")
        .select("*")
        .eq("server_id", id)
        .eq("is_hidden", false)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    if (error) throw error;
    if (!server) {
      return {
        success: false,
        error: "服务器不存在或未通过审核",
      };
    }

    const upvotes = votes?.filter((v) => v.vote_type === "upvote").length || 0;
    const downvotes =
      votes?.filter((v) => v.vote_type === "downvote").length || 0;

    client.from("server_views").insert({
      server_id: id,
      ip_address: event.node.req.socket.remoteAddress,
      user_agent: event.node.req.headers["user-agent"],
    }).catch(() => {});

    return {
      success: true,
      data: {
        id: server.id,
        name: server.name,
        description: server.description,
        ip: server.ip_address,
        port: server.port,
        version: server.version || [],
        type: server.server_type,
        authentication: server.authentication,
        tags: server.tags || [],
        icon: server.icon_url,
        gallery: server.gallery || [],
        banner: server.banner_url,
        website: server.website_url,
        isMember: server.is_member,
        isFeatured: server.is_featured,
        featuredUntil: server.featured_until,
        ownerId: server.owner_id,
        stats: {
          views: server.server_views?.[0]?.count || 0,
          favorites: server.server_favorites?.[0]?.count || 0,
          votes: {
            total: upvotes + downvotes,
            up: upvotes,
            down: downvotes,
            score: upvotes - downvotes,
          },
        },
        comments:
          comments?.map((c) => ({
            id: c.id,
            content: c.content,
            createdAt: c.created_at,
            user: {
              id: c.user_id,
              username: c.username || "用户",
              avatar: c.avatar_url || null,
            },
          })) || [],
        createdAt: server.created_at,
        updatedAt: server.updated_at,
      },
    };
  } catch (error: any) {
    console.error("获取服务器详情失败:", error);
    return {
      success: false,
      error: error.message || "获取服务器详情失败",
    };
  }
});
