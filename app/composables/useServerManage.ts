export const useServerManage = async () => {
  const route = useRoute();
  const supabase = useSupabaseClient();

  const loading = ref(true);
  const server = ref<any>(null);
  const activeTab = ref("overview");
  const user = ref<any>(null);

  const serverId = route.params.id as string;

  // 获取用户
  const {
    data: { user: currentUser },
  } = await supabase.auth.getUser();

  if (!currentUser) {
    await navigateTo("/auth/login");
    return {};
  }

  user.value = currentUser;

  // 获取服务器
  const fetchServer = async () => {
    try {
      const { data, error } = await supabase
        .from("servers")
        .select(
          `
          *,
          server_votes(count),
          server_favorites(count),
          server_views(count),
          server_comments(count)
        `,
        )
        .eq("id", serverId)
        .eq("owner_id", user.value.id)
        .single();

      if (error) throw error;
      server.value = data;
    } catch (err) {
      await navigateTo("/servers/");
    } finally {
      loading.value = false;
    }
  };

  await fetchServer();

  // 更新在线状态
  const updateOnlineStatus = async () => {
    const isOnline = Math.random() > 0.3;

    await supabase
      .from("servers")
      .update({
        online_status: isOnline,
        last_online_check: new Date().toISOString(),
      })
      .eq("id", serverId)
      .eq("owner_id", user.value.id);

    server.value.online_status = isOnline;
  };

  // 删除服务器
  const deleteServer = async () => {
    if (!confirm("确定删除服务器？")) return;

    await supabase
      .from("servers")
      .delete()
      .eq("id", serverId)
      .eq("owner_id", user.value.id);

    await navigateTo("/servers/");
  };

  return {
    loading,
    server,
    activeTab,
    updateOnlineStatus,
    deleteServer,
  };
};
