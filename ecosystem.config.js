module.exports = {
  apps: [
    {
      name: "bizup-bp",
      script: "./node_modules/.bin/next",
      args: "start -p 3045",
      max_memory_restart: "400M",
      instances: "4",
      exec_mode: "cluster",
    },
  ],
};
