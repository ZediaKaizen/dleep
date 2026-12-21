type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function message(control: Control): string {
  if (control.validity.valid) return '';
  if (control.validity.typeMismatch) return 'Enter an email address like name@example.com.';
  if (control.type === 'checkbox') return 'Tick this box to continue.';
  const label = control.labels?.[0]?.textContent?.trim().toLowerCase() ?? 'this field';
  return control instanceof HTMLSelectElement ? `Choose an option for ${label}.` : `Enter ${label}.`;
}

for (const form of document.querySelectorAll<HTMLFormElement>('[data-form]')) {
  const status = form.querySelector<HTMLElement>('[role=status]')!;
  const errors = [...form.querySelectorAll<HTMLElement>('[data-error-for]')];
  const controlFor = (error: HTMLElement) => form.elements.namedItem(error.dataset.errorFor!) as Control;

  const check = (error: HTMLElement) => {
    const control = controlFor(error);
    error.textContent = message(control);
    if (control.validity.valid) control.removeAttribute('aria-invalid');
    else control.setAttribute('aria-invalid', 'true');
    return control.validity.valid;
  };

  form.querySelector('fieldset')!.disabled = false;
  for (const error of errors) {
    // Clear a mistake as soon as it is fixed, but never flag one while someone is still typing.
    controlFor(error).addEventListener('input', () => { if (error.textContent) check(error); });
  }
  // The picture box hides the browser's own file control, so show what was picked.
  const fileName = form.querySelector<HTMLElement>('[data-file-name]');
  form.querySelector<HTMLInputElement>('[type=file]')?.addEventListener('change', (event) => {
    const [file] = (event.target as HTMLInputElement).files ?? [];
    fileName!.textContent = file ? `Chosen: ${file.name}` : 'No picture chosen.';
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    const wrong = errors.filter((error) => !check(error));
    if (wrong.length) return controlFor(wrong[0]).focus();
    status.textContent = 'This form opens when the site launches. Nothing was sent.';
  });
}
