import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  let router: jasmine.SpyObj<Router>;

  function runGuard(platform: 'browser' | 'server', user: object | null) {
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: platform },
        { provide: Router, useValue: router },
        { provide: Auth, useValue: { onAuthStateChanged: (next: (user: object | null) => void) => next(user) } },
      ],
    });
    return TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
  }

  it('opens the page for a signed-in user', async () => {
    expect(await runGuard('browser', { uid: 'u1' })).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('sends a signed-out user to the home page', async () => {
    expect(await runGuard('browser', null)).toBeFalse();
    expect(router.navigate).toHaveBeenCalledOnceWith(['']);
  });

  it('does not redirect on the server, where the user is unknown', async () => {
    expect(await runGuard('server', null)).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
