/// <reference types="vite/client" />

export const createRealCloudService = () => {
  const envId = import.meta.env.VITE_TCB_ENV_ID;

  // --- 新增：耐心等待 SDK 下载完成的小助手 ---
  const waitForSDK = async () => {
    // 循环等 20 次，每次 0.5 秒，最多等 10 秒
    for (let i = 0; i < 20; i++) {
      if ((window as any).cloudbase) {
        return (window as any).cloudbase;
      }
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    return null;
  };

  return {
    init: async () => {
      try {
        console.log('⏳ 正在等待腾讯云 SDK 下载...');
        // 呼叫小助手，等包裹寄到
        const cloudbase = await waitForSDK();
        
        if (!cloudbase) {
          console.error('❌ 腾讯云 SDK 下载超时，可能是网络问题，请刷新页面重试');
          return false;
        }

        console.log('✅ SDK 准备就绪，正在连接腾讯云...');
        const app = cloudbase.init({ env: envId || '' });
        const auth = app.auth();
        const db = app.database();

        // 执行匿名登录
        const loginState = await auth.getLoginState();
        if (!loginState) {
          await auth.anonymousAuthProvider().signIn();
          console.log('🔑 匿名登录成功');
        } else {
          console.log('🔑 已经登录过了');
        }

        // 把门钥匙存好
        (window as any).tcbApp = app;
        return true;
      } catch (error) {
        console.error('❌ 云服务连接失败:', error);
        return false;
      }
    },

    syncAllData: async (data: any) => {
      const app = (window as any).tcbApp;
      if (!app) throw new Error('云服务未连接，请刷新页面');
      const db = app.database();
      
      try {
        // 使用约定的共享格子 ID
        const userDoc = db.collection('chronos_user_data').doc('my-shared-data');
        const res = await userDoc.get();
        
        if (res.data && res.data.length > 0) {
          await userDoc.update({ ...data, updatedAt: db.serverDate() });
        } else {
          await userDoc.set({ ...data, createdAt: db.serverDate(), updatedAt: db.serverDate() });
        }
        return { success: true };
      } catch (error: any) {
        throw new Error(error.message || '同步失败');
      }
    },

    getAllData: async () => {
      const app = (window as any).tcbApp;
      if (!app) throw new Error('云服务未连接，请刷新页面');
      const db = app.database();

      try {
        const res = await db.collection('chronos_user_data').doc('my-shared-data').get();
        if (res.data && res.data.length > 0) return res.data[0];
        throw new Error('云端暂无数据');
      } catch (error: any) {
        throw error;
      }
    },

    getSyncStatus: () => ({
      isConnected: !!(window as any).tcbApp,
      userId: 'shared-user'
    })
  };
};

export const cloudService = createRealCloudService();