const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../index');
const conexion = require('../scr/conexion');

test('the login page starts and responds successfully', async () => {
  const server = app.listen(0, '127.0.0.1');

  try {
    await new Promise(resolve => server.once('listening', resolve));
    const port = server.address().port;
    const statusCode = await new Promise((resolve, reject) => {
      const request = http.get(
        { hostname: '127.0.0.1', port, path: '/login', timeout: 1000 },
        response => {
          response.resume();
          resolve(response.statusCode);
        }
      );
      request.on('timeout', () => request.destroy(new Error('request timed out')));
      request.on('error', reject);
    });
    assert.equal(statusCode, 200);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await new Promise(resolve => conexion.end(resolve));
  }
});
