import { app } from '../src/server.js';
import { connectDB } from '../src/config/db.js';

let databaseReady;

export default async function handler(req, res) {
  databaseReady ||= connectDB();
  await databaseReady;
  return app(req, res);
}
