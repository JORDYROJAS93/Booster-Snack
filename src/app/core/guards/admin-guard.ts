import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { filter, firstValueFrom, map, take } from 'rxjs';
import { AuthService } from '../services/auth';

export const adminGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isAdmin = await firstValueFrom(
    authService.isAdmin$.pipe(
      filter((val): val is boolean => typeof val === 'boolean'),
      take(1),
      map((val) => val)
    )
  );

  if (isAdmin) {
    return true;
  }

  return router.parseUrl('/productos');
};