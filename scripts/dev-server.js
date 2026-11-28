require("./build-site");
const { createApp } = require("../server");
const args = process.argv.slice(2);
const value = (key) => args[args.indexOf(key) + 1];
const port = args.includes("--port")
  ? Number(value("--port"))
  : Number(process.env.PORT || 3000);
const host = args.includes("--host") ? value("--host") : "127.0.0.1";
createApp().listen(port, host, () =>
  console.log(`ScanMyFace preview ready on ${host}:${port}`),
);
