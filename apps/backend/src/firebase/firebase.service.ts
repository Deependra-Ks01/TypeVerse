import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService {
  constructor(@Inject('FIREBASE_ADMIN') private readonly firebaseApp: admin.app.App | null) {}

  async verifyToken(idToken: string): Promise<admin.auth.DecodedIdToken> {
    if (!this.firebaseApp) {
      throw new UnauthorizedException('Firebase not configured');
    }
    try {
      return await admin.auth().verifyIdToken(idToken);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  async getUser(uid: string): Promise<admin.auth.UserRecord | null> {
    if (!this.firebaseApp) return null;
    try {
      return await admin.auth().getUser(uid);
    } catch {
      return null;
    }
  }
}
