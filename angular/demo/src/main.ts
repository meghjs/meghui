import { bootstrapApplication } from '@angular/platform-browser';
import { provideZonelessChangeDetection } from '@angular/core';
import '@meghjs/meghui-angular/styles.css';
import './showcase.css';
import './ng-demo.css';
import { App } from './app';

if (location.hash === '#test') {
  // a headless check of the component fixes (demo/src/test.ts)
  void import('./test').then(async ({ TestApp, runChecks }) => {
    document.body.insertAdjacentHTML('afterbegin', '<app-test></app-test>');
    const ref = await bootstrapApplication(TestApp, { providers: [provideZonelessChangeDetection()] });
    const result = await runChecks(ref.components[0].instance as InstanceType<typeof TestApp>);
    document.body.setAttribute('data-result', result);
  }).catch((e) => document.body.setAttribute('data-result', 'THREW ' + e));
} else {
  bootstrapApplication(App, { providers: [provideZonelessChangeDetection()] }).catch((e) => console.error(e));
}
