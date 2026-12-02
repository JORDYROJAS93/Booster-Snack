import { Injectable } from '@angular/core';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, doc, onSnapshot } from 'firebase/firestore';
import { Observable, of, switchMap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = getAuth();
  private db = getFirestore();

  user$ = new Observable<User | null>((subscriber) => {
    return onAuthStateChanged(this.auth, (user) => subscriber.next(user));
  });

  isAdmin$: Observable<boolean> = this.user$.pipe(
    switchMap((user) => {
      if (!user) {
        return of(false);
      }
      const adminDocRef = doc(this.db, 'admins', user.uid);
      return new Observable<boolean>((subscriber) => {
        const unsubscribe = onSnapshot(
          adminDocRef,
          (snap) => {
            const data = snap.data() as { active?: boolean } | undefined;
            subscriber.next(snap.exists() && data?.active !== false);
          },
          () => subscriber.next(false)
        );
        return () => unsubscribe();
      });
    })
  );

  loginWithGoogle() {
    return signInWithPopup(this.auth, new GoogleAuthProvider());
  }

  logout() {
    return signOut(this.auth);
  }
}