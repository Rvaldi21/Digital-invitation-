// config.js ditulis untuk browser (mengisi window.APP_CONFIG). Worker tidak punya
// "window", jadi disiapkan di sini. File ini harus di-import SEBELUM config.js.
globalThis.window ??= globalThis;
