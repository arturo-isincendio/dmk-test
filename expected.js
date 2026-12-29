const { ConsoleLogger, DeviceManagementKitBuilder, GetAppAndVersionCommand } =
  require(
    "@ledgerhq/device-management-kit",
  );
const { filter, firstValueFrom } = require("rxjs");
const path = require("node:path");

const transportEntry = require.resolve(
  "@ledgerhq/device-transport-kit-node-hid",
);
const nodeHidPath = require.resolve("node-hid", {
  paths: [path.dirname(transportEntry)],
});
const HID = require(nodeHidPath);

const originalDevicesAsync = HID.devicesAsync.bind(HID);
HID.devicesAsync = async (...args) => {
  const devices = await originalDevicesAsync(...args);

  return devices.filter(
    (device) =>
      device.vendorId !== 0x2c97 || device.usagePage === 0xffa0,
  );
};

// Load the transport only after applying the filter.
const { nodeHidTransportFactory } = require(
  "@ledgerhq/device-transport-kit-node-hid",
);

(async () => {
  const dmk = new DeviceManagementKitBuilder()
    .addTransport(nodeHidTransportFactory)
    // .addLogger(new ConsoleLogger())
    .build();

  const [device] = await firstValueFrom(
    dmk.listenToAvailableDevices({}).pipe(filter((d) => d.length > 0)),
  );

  const sessionId = await dmk.connect({
    device,
    sessionRefresherOptions: { isRefresherDisabled: true },
  });

  try {
    const result = await dmk.sendCommand({
      sessionId,
      command: new GetAppAndVersionCommand(),
      abortTimeout: 5000,
    });

    console.log("Running app:", result);
  } catch (error) {
    console.error("GetAppAndVersionCommand failed:", error);
    process.exitCode = 1;
  } finally {
    try {
      await dmk.disconnect({ sessionId });
      // console.log("DMK session disconnected");
    } catch (error) {
      console.error("DMK disconnect failed:", error);
    }
  }

  process.exit(process.exitCode ?? 0);
})();
