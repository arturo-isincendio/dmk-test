# DMK test

A simple `GetAppAndVersionCommand` hangs indefinately on Linux, apparently due to multiple HID interfaces present. Maybe related to PR [#1399](https://github.com/LedgerHQ/device-sdk-ts/pull/1399) .

`node actual.js` displays the error

`node expected.js` includes a HID device filter by usagePage and displays the app name and version correctly

Tested with a Ledger Nano S Plus with firmware v1.7.2, Ethereum app v1.24.0;
on Linux 7.2.15, Node.js v24.22.3, using USB port.