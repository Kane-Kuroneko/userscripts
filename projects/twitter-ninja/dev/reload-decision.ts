/** 同一次打开最多刷新这么多次。再刷就会在上一次导航还没落地时叠上去，Chrome 会把标签打崩。 */
export const DEV_RELOAD_LIMIT = 5;

export interface DevReloadInput {
   ready: boolean;
   hidden: boolean;
   reloading: boolean;
   running: string;
   serverHash: string | null;
   attemptsForHash: number;
}

export type DevReloadAction = 'wait' | 'current' | 'give-up' | 'reload';

export interface DevReloadDecision {
   action: DevReloadAction;
   warn: boolean;
   nextAttempts: number;
}

export function decideDevReload(input: DevReloadInput): DevReloadDecision {
   if (input.reloading || !input.ready || input.hidden) {
      return { action: 'wait', warn: false, nextAttempts: input.attemptsForHash };
   }
   if (!input.serverHash || !/^[a-f0-9]{8,64}$/.test(input.serverHash)) {
      return { action: 'wait', warn: false, nextAttempts: input.attemptsForHash };
   }
   if (input.serverHash === input.running) {
      return { action: 'current', warn: false, nextAttempts: 0 };
   }
   if (input.attemptsForHash >= DEV_RELOAD_LIMIT) {
      const firstStop = input.attemptsForHash === DEV_RELOAD_LIMIT;
      return {
         action: 'give-up',
         warn: firstStop,
         nextAttempts: firstStop ? DEV_RELOAD_LIMIT + 1 : input.attemptsForHash,
      };
   }
   return { action: 'reload', warn: false, nextAttempts: input.attemptsForHash + 1 };
}
