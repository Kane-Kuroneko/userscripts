// 试验区配置仅驻留内存，与脚本管理器保存的正式版偏好隔离。
export const experimentSettings = {
   autoBlockEnabled: false,
   autoBlockMutualBlockers: true,

   aiEnabled: false,
   aiEndpoint: 'http://127.0.0.1:11434/v1/chat/completions',
   aiModel: 'llama3.2',
   aiAutoEvaluate: false,
   aiBlockThreshold: 75,
   requestDelay: 1000,
};
