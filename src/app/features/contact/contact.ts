import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css'
})
export class Contact {
  private db = getFirestore();

  fullName = signal('');
  email = signal('');
  message = signal('');

  sending = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  async onSubmit() {
    const cleanName = this.fullName().trim();
    const cleanEmail = this.email().trim();
    const cleanMessage = this.message().trim();

    this.successMessage.set('');
    this.errorMessage.set('');

    if (!cleanName || !cleanEmail || !cleanMessage) {
      this.errorMessage.set('Completa tu nombre, correo electrónico y mensaje.');
      return;
    }

    this.sending.set(true);

    try {
      await addDoc(collection(this.db, 'contactMessages'), {
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage,
        createdAt: serverTimestamp()
      });

      this.fullName.set('');
      this.email.set('');
      this.message.set('');
      this.successMessage.set('¡Mensaje enviado! Te responderemos pronto.');
    } catch (err) {
      console.error(err);
      this.errorMessage.set(
        'No se pudo enviar el mensaje. Intenta nuevamente o escríbenos por WhatsApp.'
      );
    } finally {
      this.sending.set(false);
    }
  }
}