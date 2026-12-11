// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
// This entry runs in the packaged Node service, with no DOM or Electron dependency.
import '../../main/index';
import { send } from './transport';
setImmediate(() => send({ kind: 'controller-ready' }));
