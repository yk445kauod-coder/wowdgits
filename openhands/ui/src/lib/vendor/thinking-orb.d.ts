export type OrbState =
  | 'idle'
  | 'connecting'
  | 'thinking'
  | 'searching'
  | 'working'
  | 'solving'
  | 'responding';

export declare class ThinkingOrb {
  constructor(
    host: HTMLElement,
    options?: {
      state?: OrbState;
      variant?: 'classic' | 'aurora' | string;
      size?: number;
      theme?: 'dark' | 'light';
      speed?: number;
      ariaLabel?: string;
    }
  );
  setState(state: OrbState | string): void;
  destroy(): void;
}
