import {NativeModules} from 'react-native';
import {PhotoResult} from '../domain/models/Task';

interface ICameraModule {
  openCamera(): Promise<PhotoResult | null>;
}

const {CameraModule} = NativeModules as {CameraModule: ICameraModule};

export function useCameraModule() {
  const capturePhoto = async (): Promise<PhotoResult | null> => {
    if (!CameraModule) {
      throw new Error('CameraModule native module not found. Ensure the app is built natively.');
    }
    return CameraModule.openCamera();
  };

  return {capturePhoto};
}
