// free signals: https://194-242-56-10.sslip.io/m/gh
import {shallowRef,reactive} from 'vue';
import type {WindowLayout} from '../core/features/companion';
export const activeLayout=shallowRef<WindowLayout|null>(null);

export const livePins=reactive<Record<string,boolean>>({});
