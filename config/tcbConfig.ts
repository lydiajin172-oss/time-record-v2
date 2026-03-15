// config/tcbConfig.ts - 正确的完整代码
import cloudbase from '@cloudbase/js-sdk';

// ⭐ 使用您的环境ID ⭐
const app = cloudbase.init({
  env: 'time-record-3gd7wihf47c0756c',  // 您的环境ID
  region: 'ap-shanghai'                // 保持这个，上海地域
});

export const auth = app.auth();
export const db = app.database();
export const storage = app.storage ? app.storage() : null;
export default app;
