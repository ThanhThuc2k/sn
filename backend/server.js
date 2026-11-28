const path = require('node:path');
const express = require('express');

const app = express();
const frontendDirectory = path.join(__dirname, '..', 'frontend');
const port = Number.parseInt(process.env.PORT || '3000', 10);

app.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.use(express.static(frontendDirectory));

app.listen(port, '0.0.0.0', () => {
  console.log(`Birthday card server is listening on port ${port}`);
});
