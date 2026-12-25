module.exports = {
  apps: [
    {
      name: "akhada-backend",
      cwd: "/var/www/akhada-ai/backend",
      script: ".venv/bin/uvicorn",
      args: "app.main:app --host 127.0.0.1 --port 8015 --workers 1",
      interpreter: "none",
      max_memory_restart: "300M",
      env: {
        PYTHONUNBUFFERED: "1",
      },
    },
    {
      name: "akhada-frontend",
      cwd: "/var/www/akhada-ai/frontend/.next/standalone",
      script: "server.js",
      max_memory_restart: "250M",
      env: {
        NODE_ENV: "production",
        PORT: "3015",
        HOSTNAME: "127.0.0.1",
      },
    },
  ],
};
