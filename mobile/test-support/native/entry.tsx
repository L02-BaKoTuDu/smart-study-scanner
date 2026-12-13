import { registerRootComponent } from 'expo';
import Constants from 'expo-constants';
import { assertVerificationTarget } from './verificationPolicy';
import { VerificationApp } from './VerificationApp';

assertVerificationTarget({ development: __DEV__, applicationId: Constants.expoConfig?.android?.package, name: Constants.expoConfig?.name });

registerRootComponent(VerificationApp);
