import { useState } from 'react';
import { savePasscode, useSenderState } from '../store/send';
import { refreshTeams } from '../store/teams';
import { Button } from './ui/button';

/**
 * Asks for the scouting passcode, once per phone. Used on the main screen and
 * on the QR screen, so a scout sees it wherever they are after Commit.
 *
 * Not a <form>: it sits inside the app's own form, and a form inside a form is
 * not allowed. A native submit reloaded the page.
 */
export function PasscodeBox() {
  const [value, setValue] = useState('');
  const message = useSenderState(state => state.passcodeMessage);
  const submit = () => {
    if (value.trim()) {
      savePasscode(value);
      void refreshTeams();
      setValue('');
    }
  };
  return (
    <div className="flex w-full flex-col gap-2 rounded-md border border-input bg-secondary p-2">
      <p className="text-sm">
        {message ||
          'Enter the scouting passcode so matches can be sent. You only need to do this once on this phone.'}
      </p>
      <input
        type="password"
        autoComplete="off"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        }}
        className="w-full rounded-md border border-input bg-background px-3 py-2"
        aria-label="Scouting passcode"
      />
      <Button type="button" disabled={!value.trim()} onClick={submit}>
        Save passcode
      </Button>
    </div>
  );
}
