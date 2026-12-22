import Gio from "gi://Gio";

// Skip ddcutil's slow post-write verification to keep the slider responsive.
const DDCUTIL_SLEEP_MULTIPLIER = "0.5";

const runCommandAsync = (args, callback) => {
  try {
    const subprocess = new Gio.Subprocess({
      argv: args,
      flags: Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE,
    });
    subprocess.init(null);
    subprocess.communicate_utf8_async(null, null, (proc, result) => {
      try {
        const [, stdout] = (proc ?? subprocess).communicate_utf8_finish(result);
        callback(stdout ?? "");
      } catch {
        callback("");
      }
    });
  } catch {
    callback("");
  }
};

export const parseDisplays = (stdout) => {
  const displays = [];
  const blocks = stdout.split(/^Display\s+\d+/m);
  for (const block of blocks) {
    if (!block.trim()) continue;
    const busMatch = block.match(/I2C bus:\s+\/dev\/i2c-(\d+)/);
    const monitorMatch = block.match(/Monitor:\s+(.+)/);
    const connectorMatch = block.match(/DRM connector:\s+card\d+-(\S+)/);
    if (!busMatch) continue;
    const bus = busMatch[1];
    const name = monitorMatch ? monitorMatch[1].trim() : `Display (bus ${bus})`;
    const connector = connectorMatch ? connectorMatch[1] : "";
    displays.push({ bus, name, connector });
  }
  return displays;
};

export const detectDisplays = (callback) => {
  runCommandAsync(["ddcutil", "detect", "--brief"], (stdout) => {
    callback(parseDisplays(stdout));
  });
};

export const readBrightness = (bus, vcpCode, callback) => {
  runCommandAsync(
    [
      "ddcutil",
      "getvcp",
      vcpCode,
      "--bus",
      bus,
      "--brief",
      "--sleep-multiplier",
      DDCUTIL_SLEEP_MULTIPLIER,
    ],
    (stdout) => {
      const match = stdout.match(/VCP\s+\w+\s+\w+\s+(\d+)\s+(\d+)/);
      callback(match ? parseInt(match[1], 10) : null);
    },
  );
};

export const setBrightness = (bus, vcpCode, value, callback) => {
  runCommandAsync(
    [
      "ddcutil",
      "setvcp",
      vcpCode,
      String(value),
      "--bus",
      bus,
      "--noverify",
      "--sleep-multiplier",
      DDCUTIL_SLEEP_MULTIPLIER,
    ],
    () => callback(),
  );
};
