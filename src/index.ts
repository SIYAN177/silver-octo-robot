import './index.css';

// 动态导入 main 模块
const initApp = async () => {
  const { initApp: init } = await import('./main');
  init();
};

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', initApp);
