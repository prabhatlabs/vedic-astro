import { setEphemerisAdapter } from "./adapter.ts";
import { nativeEphemerisAdapter } from "./native.ts";

setEphemerisAdapter(nativeEphemerisAdapter);
