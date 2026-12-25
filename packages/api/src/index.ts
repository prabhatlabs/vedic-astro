import swe3Module from "swe3wasm/wasm/swe3.wasm";
import { initWasmEphemeris } from "@vedic-astro/engine/worker";
import { createApi } from "./app.ts";

const app = createApi(() =>
  initWasmEphemeris({
    instantiateWasm(
      imports: WebAssembly.Imports,
      receiveInstance: (instance: WebAssembly.Instance, module: WebAssembly.Module) => void,
    ) {
      const instance = new WebAssembly.Instance(swe3Module, imports);
      receiveInstance(instance, swe3Module);
      return instance.exports;
    },
  }),
);

export default app;
