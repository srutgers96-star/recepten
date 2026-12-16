// "Deel deze app" (Meer): the sentence, the address, and the share sheet with the clipboard behind it.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appInfo, SHARE_URL } from '../src/components/AppInfo';
import { buildAppShareMessage } from '../src/domain/message';
import { shareOrCopy } from '../src/share-actions';

afterEach(() => vi.unstubAllGlobals());

describe('buildAppShareMessage', () => {
  it('is one sentence with the address alone on the last line', () => {
    expect(buildAppShareMessage({ url: SHARE_URL, lang: 'nl' })).toBe(
      "🍲 Rutgers' Recepten: ons familiekookboek als gratis app, met weekplan en boodschappenlijst. Open de link en zet de app op je telefoon:\nhttps://srutgers96-star.github.io/recepten/",
    );
    expect(buildAppShareMessage({ url: SHARE_URL, lang: 'en' })).toBe(
      "🍲 Rutgers' Recipes: our family cookbook as a free app, with a week plan and a shopping list. Open the link and put the app on your phone:\nhttps://srutgers96-star.github.io/recepten/",
    );
  });

  it('shares the open app, not the address in the bar (next, a dev server)', () => {
    vi.stubGlobal('location', new URL('http://192.168.1.10:5173/recepten/next/#/more'));
    expect(appInfo.inviteUrl).toBe(SHARE_URL);
  });
});

describe('shareOrCopy', () => {
  const copy = (ok: boolean) => ({ writeText: vi.fn(() => (ok ? Promise.resolve() : Promise.reject(new Error('no')))) });
  const named = (name: string) => Object.assign(new Error(name), { name });

  it('opens the share sheet inside the tap, with exactly one field', async () => {
    const share = vi.fn(() => Promise.resolve());
    const clipboard = copy(true);
    vi.stubGlobal('navigator', { share, clipboard });
    const done = shareOrCopy('x');
    expect(share.mock.calls).toEqual([[{ text: 'x' }]]);
    expect(await done).toBe('shared');
    expect(clipboard.writeText).not.toHaveBeenCalled();
  });

  it('copies nothing when the share sheet is closed', async () => {
    const clipboard = copy(true);
    vi.stubGlobal('navigator', { share: () => Promise.reject(named('AbortError')), clipboard });
    expect(await shareOrCopy('x')).toBe('aborted');
    expect(clipboard.writeText).not.toHaveBeenCalled();
  });

  it('copies without a share sheet (inside the tap, without leaving the app) and when it refuses', async () => {
    const clipboard = copy(true);
    const location = { href: 'here' };
    vi.stubGlobal('location', location);
    vi.stubGlobal('navigator', { clipboard });
    const done = shareOrCopy('x');
    expect(clipboard.writeText).toHaveBeenCalledWith('x');
    expect(await done).toBe('copied');
    expect(location.href).toBe('here');
    vi.stubGlobal('navigator', { share: () => Promise.reject(named('NotAllowedError')), clipboard });
    expect(await shareOrCopy('x')).toBe('copied');
    vi.stubGlobal('navigator', { clipboard: copy(false) });
    expect(await shareOrCopy('x')).toBe('failed');
  });
});
