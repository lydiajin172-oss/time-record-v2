// src/types/cloudbase.d.ts - 修正后的版本
declare module '@cloudbase/js-sdk' {
  export interface UserInfo {
    uid: string;
    displayName?: string;
    photoURL?: string;
    email?: string;
    emailVerified: boolean;
    isAnonymous: boolean;
    providerId: string;
  }

  export interface AuthProvider {
    signIn(): Promise<{ user: UserInfo }>;
  }

  export interface Database {
    collection(path: string): {
      doc(id: string): {
        get(): Promise<{ data: any }>;
        set(data: any): Promise<void>;
        delete(): Promise<void>;
      };
      add(data: any): Promise<void>;
      get(): Promise<{ data: any[] }>;
      watch(options: any): any;
    };
    batch(): any;
  }

  export interface Storage {
    uploadFile(options: any): Promise<any>;
  }

  export interface Auth {
    getLoginState(): Promise<{ user: UserInfo } | null>;
    anonymousAuthProvider(): { signIn(): Promise<{ user: UserInfo }> };
    signInWithEmailAndPassword(email: string, password: string): Promise<{ user: UserInfo }>;
    createUserWithEmailAndPassword(email: string, password: string): Promise<{ user: UserInfo }>;
    signOut(): Promise<void>;
    getCurrenUser(): Promise<UserInfo>;
  }

  export interface App {
    auth(): Auth;
    database(): Database;
    storage(): Storage;
  }

  const cloudbase: {
    init(config: { env: string; region?: string }): App;
    version: string;
  };

  export default cloudbase;
}