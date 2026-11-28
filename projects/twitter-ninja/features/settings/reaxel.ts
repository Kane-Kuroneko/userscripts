import { createReaxable, reaxel } from 'reaxes';

export const reaxel_SettingsPanel = reaxel(() => {
   const { store, setState } = createReaxable({ opened: false });
   return { store, open: () => setState({ opened: true }), close: () => setState({ opened: false }) };
});
