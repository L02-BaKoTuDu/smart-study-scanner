import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import App from '../App';
import { appMonitoring } from '../src/bootstrap/monitoring';
const Root=appMonitoring.wrapRoot(App);
export default function RootLayout() {
  return <Root><StatusBar style="dark" /><Stack screenOptions={{ headerShown:false,contentStyle:{ backgroundColor:'white' } }} /></Root>;
}
