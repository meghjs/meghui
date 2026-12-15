// #test: renders the components the Angular fixes touch and checks the DOM (used by a headless browser run).
import { Component, signal } from '@angular/core';
import {
  M_UI, MOtp, type ChartConfig,
} from '@meghjs/meghui-angular';

@Component({
  selector: 'app-test',
  imports: [M_UI],
  template: `
    <m-icon-sprite />
    <div id="f1"><m-field label="Email" help="We never share it" [error]="emailError()"><input mInput /></m-field></div>
    <div id="f2"><m-field label="Name"><input mInput id="nm" /></m-field></div>
    <div id="f3"><m-field label="Role"><select mSelect size="sm"><option>Admin</option></select></m-field></div>
    <div id="f4"><m-field label="Password" help="8+ characters"><m-password-input /></m-field></div>
    <div id="f5"><m-field label="Tags"><m-chip-input id="tags" /></m-field></div>
    <div id="f6"><m-field label="Due" help="Pick a day"><m-date-picker id="due" [placeholder]="placeholder()" /></m-field></div>
    <m-search-select id="regions" [options]="[{ value: 'eu', label: 'Europe' }]" />
    <m-check-card title="Team" value="team" name="plan" />
    <m-dropzone title="Drop a CSV" compact />
    <m-form-section title="Profile">x</m-form-section>
    <m-alert variant="danger" title="Failed">Disk full</m-alert>
    <m-chart title="Requests" [config]="chart" />
    <m-uploader [title]="upTitle()" hint="PNG" />
    <m-loading-overlay [show]="true" />
    <m-skeleton id="sk" />
    <m-checkbox id="cb" label="Off" disabled />
    <m-toast id="toast" type="success" (closed)="toastClosed.set(true)">Saved</m-toast>
    <m-otp #otp [length]="4" [invalid]="otpBad()" />
    <strong id="count" mCountUp [to]="48.2" [decimals]="1" prefix="$" suffix="K"></strong>
    <m-modal [(open)]="modalOpen">No title here</m-modal>
    <p id="state">{{ toastClosed() }}</p>
  `,
})
export class TestApp {
  readonly emailError = signal<string | null>('Enter a valid email');
  readonly placeholder = signal('Pick a date');
  readonly upTitle = signal('Drop files');
  readonly toastClosed = signal(false);
  readonly otpBad = signal(false);
  readonly modalOpen = signal(true);
  readonly chart: ChartConfig = { type: 'line', labels: ['a'], series: [{ name: 'x', values: [1] }] };
  static otp: MOtp | null = null;
}

export async function runChecks(app: TestApp): Promise<string> {
  const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
  const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
  const out: string[] = [];
  const check = (name: string, ok: boolean, detail = '') => out.push(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`);
  await wait(800); // widgets load lazily

  // 1. id / title only on the right element
  const hostIds = [...document.querySelectorAll('m-chip-input[id], m-password-input[id], m-search-select[id], m-date-picker[id], m-checkbox[id]')].map((e) => e.tagName);
  check('no id on component hosts', hostIds.length === 0, hostIds.join(','));
  const titled = [...document.querySelectorAll('[title]')].filter((e) => e.tagName.startsWith('M-')).map((e) => e.tagName);
  check('no native title on component hosts', titled.length === 0, titled.join(','));
  check('chip input id on the text box', !!$('#tags')?.matches('input'));
  check('search select id on the native select', !!$('#regions')?.matches('select'));
  check('checkbox id on the input', !!$('#cb')?.matches('input'));

  // 2. m-field linking
  const f1i = $<HTMLInputElement>('#f1 input')!, f1l = $<HTMLLabelElement>('#f1 label')!, f1h = $('#f1 .m-help')!;
  check('field: control gets an id', !!f1i.id);
  check('field: label points at it', f1l.htmlFor === f1i.id && !!f1i.id, `${f1l.htmlFor} / ${f1i.id}`);
  check('field: described by the message', f1i.getAttribute('aria-describedby') === f1h.id && !!f1h.id);
  check('field: error marks it invalid', f1i.getAttribute('aria-invalid') === 'true' && f1i.classList.contains('is-danger'));
  app.emailError.set(null);
  await wait();
  check('field: no error, not invalid', f1i.getAttribute('aria-invalid') === null && !f1i.classList.contains('is-danger'));
  check('field: help still describes it', f1i.getAttribute('aria-describedby') === $('#f1 .m-help')?.id && $('#f1 .m-help')?.textContent === 'We never share it');
  check('field: own id kept and used by the label', $<HTMLLabelElement>('#f2 label')!.htmlFor === 'nm' && !!$('#nm'));
  const sel = $<HTMLSelectElement>('#f3 select')!;
  check('select size="sm": small class, no native size', sel.classList.contains('m-input-sm') && !sel.hasAttribute('size'), sel.className);
  check('field: select linked', $<HTMLLabelElement>('#f3 label')!.htmlFor === sel.id && !!sel.id);
  const pw = $<HTMLInputElement>('#f4 input')!;
  check('field: password linked', $<HTMLLabelElement>('#f4 label')!.htmlFor === pw.id && pw.getAttribute('aria-describedby') === $('#f4 .m-help')!.id);
  check('field: chip input linked', $<HTMLLabelElement>('#f5 label')!.htmlFor === 'tags');
  const due = $<HTMLInputElement>('#due');
  check('field: date picker input has the id', !!due && due.tagName === 'INPUT' && $<HTMLLabelElement>('#f6 label')!.htmlFor === 'due');
  check('field: date picker described', due?.getAttribute('aria-describedby') === $('#f6 .m-help')?.id);

  // 3. date picker follows its inputs
  const dueBefore = $('#f6 m-date-picker')!.textContent;
  app.placeholder.set('When is it due?');
  await wait(400);
  const shown = $('#f6 m-date-picker')!.innerHTML.includes('When is it due?');
  check('date picker: new placeholder applied', shown, dueBefore?.slice(0, 40));

  // 4. other components
  check('dropzone compact', !!$('m-dropzone .m-dropzone.is-compact'));
  check('danger alert icon is x-circle', $('m-alert use')?.getAttribute('href') === '#i-x-circle', $('m-alert use')?.getAttribute('href') ?? '');
  check('skeleton defaults to a text line', !!$('#sk')?.classList.contains('m-skeleton-text') || !!$('m-skeleton.m-skeleton-text'));
  check('loading overlay: no default title', !$('m-loading-overlay .m-loading-overlay')!.textContent!.includes('Loading'));
  check('bare disabled on m-checkbox', !!$<HTMLInputElement>('#cb')?.disabled);
  check('count-up starts from a formatted zero', /^\$0\.0K$|^\$\d/.test($('#count')!.textContent!.trim()), $('#count')!.textContent!);
  const dlg = $<HTMLDialogElement>('m-modal dialog')!;
  check('modal without title: no empty heading', !dlg.querySelector('h3') && !dlg.hasAttribute('aria-labelledby'));
  check('modal without title: still has a close button', !!dlg.querySelector('[aria-label=Close]'));
  app.modalOpen.set(false);
  await wait();

  // 5. toast close event
  $<HTMLButtonElement>('#toast .m-toast-close, m-toast .m-toast-close')!.click();
  await wait();
  check('toast emits (closed)', app.toastClosed() === true);

  // 6. uploader rebuilds on a new title
  app.upTitle.set('Drop invoices');
  await wait(400);
  check('uploader: new title applied', $('m-uploader')!.textContent!.includes('Drop invoices'));

  // 7. OTP: a second wrong code shows the error again
  const boxes = () => [...document.querySelectorAll<HTMLInputElement>('m-otp input')];
  const type = (code: string) => code.split('').forEach((ch, i) => { const b = boxes()[i]; b.value = ch; b.dispatchEvent(new Event('input', { bubbles: true })); });
  const otpHost = $('m-otp')!;
  type('1234'); await wait();
  app.otpBad.set(true); await wait();
  const first = otpHost.classList.contains('is-danger');
  boxes()[3].value = ''; boxes()[3].dispatchEvent(new Event('input', { bubbles: true })); await wait();   // the user starts over
  const hiddenWhileTyping = !otpHost.classList.contains('is-danger');
  type('5678'); await wait();   // second wrong code; invalid stays true
  check('otp: error shown, hidden while typing, shown again for a new code', first && hiddenWhileTyping && otpHost.classList.contains('is-danger'), `${first} ${hiddenWhileTyping} ${otpHost.className}`);

  return out.join('\n');
}
