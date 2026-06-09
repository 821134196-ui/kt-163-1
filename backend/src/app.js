const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const projectRoutes = require('./routes/projectRoutes');
const callSheetRoutes = require('./routes/callSheetRoutes');
const sceneRoutes = require('./routes/sceneRoutes');
const shootLogRoutes = require('./routes/shootLogRoutes');
const footageRoutes = require('./routes/footageRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const db = require('./config/database');

const app = express();

db.connect();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/projects', projectRoutes);
app.use('/api/call-sheets', callSheetRoutes);
app.use('/api/scenes', sceneRoutes);
app.use('/api/shoot-logs', shootLogRoutes);
app.use('/api/footage', footageRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/notifications', notificationRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

module.exports = app;
