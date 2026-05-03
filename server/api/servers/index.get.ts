// server/api/servers/index.get.ts
import { serverSupabaseClient } from "#supabase/server";

export default defineEventHandler(async (event) => {
  try {
    setHeaders(event, {
      "Cache-Control": "public, max-age=60, s-maxage=120",
    });
    const client = await serverSupabaseClient(event);

    const query = getQuery(event);
    const page = Number(query.page) || 1;
    const pageSize = Number(query.pageSize) || 20;
    const offset = (page - 1) * pageSize;

    const serverType = query.serverType as string;
    const version = query.version as string;
    const tag = query.tag as string;
    const search = query.search as string;
    const authentication = query.authentication as string;

    let dbQuery = client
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
        created_at,
        updated_at,
        server_views(count),
        server_favorites(count),
        server_votes(count)
      `,
        { count: "exact" },
      )
      .eq("status", "approved");

    if (serverType && serverType !== "all" && serverType !== "undefined") {
      dbQuery = dbQuery.eq("server_type", serverType);
    }

    if (
      authentication &&
      authentication !== "all" &&
      authentication !== "undefined"
    ) {
      dbQuery = dbQuery.eq("authentication", authentication);
    }

    if (version && version !== "all" && version !== "undefined") {
      dbQuery = dbQuery.eq("version", version);
    }

    if (tag && tag !== "undefined") {
      dbQuery = dbQuery.contains("tags", [tag]);
    }

    if (search && search !== "undefined") {
      dbQuery = dbQuery.or(
        `name.ilike.%${search}%,description.ilike.%${search}%`,
      );
    }

    const sortBy = (query.sortBy as string) || "created_at";
    const sortOrder = (query.sortOrder as string) || "desc";
    dbQuery = dbQuery.order(sortBy, { ascending: sortOrder === "asc" });

    dbQuery = dbQuery.range(offset, offset + pageSize - 1);

    const { data, error, count } = await dbQuery;

    if (error) throw error;

    const servers =
      data?.map((server) => ({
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
        stats: {
          views: server.server_views?.[0]?.count || 0,
          favorites: server.server_favorites?.[0]?.count || 0,
          votes: server.server_votes?.[0]?.count || 0,
        },
        createdAt: server.created_at,
        updatedAt: server.updated_at,
      })) || [];

    return {
      success: true,
      data: servers,
      pagination: {
        page,
        pageSize,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / pageSize),
      },
    };
  } catch (error: any) {
    console.error("获取服务器列表失败:", error);
    return {
      success: false,
      error: error.message || "获取服务器列表失败",
      data: [],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0,
        totalPages: 0,
      },
    };
  }
});
