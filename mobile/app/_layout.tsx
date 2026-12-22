import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import App from '../App';
import { wrapMonitoringRoot } from '../src/bootstrap/monitoring';
const Root=wrapMonitoringRoot(App);
export default function RootLayout() {
  return <Root><StatusBar style="dark" /><Stack screenOptions={{ headerShown:false,contentStyle:{ backgroundColor:'white' } }} /></Root>;
}
