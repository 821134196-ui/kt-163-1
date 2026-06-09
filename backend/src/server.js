const app = require('./app');

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`[Server] 影视剧组管理系统后端运行在 http://localhost:${PORT}`);
});
