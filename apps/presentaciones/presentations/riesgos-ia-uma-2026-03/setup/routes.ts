import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router';

import configs from '#slidev/configs';

const T: Record<string, { enterPassword: string }> = {
  es: { enterPassword: 'Enter password' },
  en: { enterPassword: 'Enter password' },
  ca: { enterPassword: 'Introduïu la contrasenya' },
  gl: { enterPassword: 'Introduza o contrasinal' },
  eu: { enterPassword: 'Sartu pasahitza' },
};
const t = T[(configs as { lang?: string }).lang ?? 'es'] ?? T.es;

export default function setupRoutes(routes: RouteRecordRaw[]) {
  function passwordGuard(to: RouteLocationNormalized) {
    if (!configs.remote || configs.remote === to.query.password) return true;
    if (configs.remote && to.query.password === undefined) {
      const password = prompt(t.enterPassword);
      if (configs.remote === password) return true;
    }
    return { path: '' };
  }

  routes.push({
    name: 'mobile',
    path: '/mobile',
    component: () => import('../pages/mobile.vue'),
    beforeEnter: passwordGuard,
  });

  return routes;
}
