// Copyright (c) MiYoo.

const path = require('node:path');

const DESIGN_DOMAIN = process.env.DESIGN_DOMAIN || 'design.miyoox.com';
const DOCSITE_PORT = process.env.DOCSITE_PORT || '3100';
const DOCSITE_CWD = path.resolve(__dirname, '../apps/docsite');

module.exports = {
  apps: [
    {
      name: 'miyoo-docsite',
      cwd: DOCSITE_CWD,
      script: './node_modules/next/dist/bin/next',
      args: `start --hostname 127.0.0.1 --port ${DOCSITE_PORT}`,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_memory_restart: '1G',
      time: true,
      env: {
        NODE_ENV: 'production',
        HOSTNAME: '127.0.0.1',
        PORT: DOCSITE_PORT,
        NEXT_PUBLIC_SITE_URL: `https://${DESIGN_DOMAIN}`,
      },
    },
  ],
};
