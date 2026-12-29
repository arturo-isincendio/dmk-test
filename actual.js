const { ConsoleLogger, DeviceManagementKitBuilder, GetAppAndVersionCommand } =
  require(
    "@ledgerhq/device-management-kit",
  );
const { nodeHidTransportFactory } = require(
  "@ledgerhq/device-transport-kit-node-hid",
);
const { filter, firstValueFrom } = require("rxjs");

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
