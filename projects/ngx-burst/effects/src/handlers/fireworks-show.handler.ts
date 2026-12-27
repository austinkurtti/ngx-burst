import { NgxbFireworkOptions } from './fireworks.handler';

export interface NgxbFireworksShowOptions extends NgxbFireworkOptions {
  /** Number of fireworks to launch in the sequence. Defaults to 12. */
  count?: number;
  /** Delay in milliseconds between launches. Defaults to 200. */
  intervalMs?: number;
  /** Horizontal viewport bounds as fractions (0 to 1). Defaults to [0.33, 0.67]. */
  xBounds?: readonly [number, number];
  /** Vertical viewport bounds as fractions (0 to 1). Defaults to [0.33, 0.67]. */
  yBounds?: readonly [number, number];
}
