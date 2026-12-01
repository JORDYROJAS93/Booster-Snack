import { Injectable, inject } from '@angular/core';


@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  user$ = this.user(this.auth); // Observable con la sesión activa

  loginWithGoogle() {
    return signInWithPopup(this.auth, new GoogleAuthProvider());
  }

  logout() {
    return signOut(this.auth);
  }
}