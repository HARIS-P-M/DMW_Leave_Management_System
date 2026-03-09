import type { CapacitorConfig } from '@capacitor/cli';
<<<<<<< HEAD
import { KeyboardResize, KeyboardStyle } from '@capacitor/keyboard';

const config: CapacitorConfig = {
  appId: 'com.dmw.leaveapp',
  appName: 'நம்ம DMW',
  webDir: 'dist',
  plugins: {
    Keyboard: {
      resize: KeyboardResize.Native,
      style: KeyboardStyle.Dark,
      resizeOnFullScreen: true
    }
  }
=======

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'ionic tutorial',
  webDir: 'dist'
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
};

export default config;
