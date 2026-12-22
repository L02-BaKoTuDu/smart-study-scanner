import {SafeAreaProvider} from 'react-native-safe-area-context';
import {fireEvent,render,screen} from '@testing-library/react-native';
import PrivacyRoute from '../../app/privacy';
import {appMonitoring} from '../../src/bootstrap/monitoring';
jest.mock('expo-router',()=>({useRouter:()=>({back:jest.fn()})}));
jest.mock('../../src/bootstrap/monitoring',()=>{
  const {ConsentMonitoring}=jest.requireActual('../../src/bootstrap/ConsentMonitoring');
  return{appMonitoring:new ConsentMonitoring({ready:true,start:async()=>({telemetry:{emit:jest.fn()},close:async()=>undefined}),stopRequests:jest.fn()}),monitoringAuditEnabled:false,flushMonitoringAudit:jest.fn()};
});
test('session privacy defaults off, explains data exclusions, permits opt-in and immediate withdrawal',async()=>{
 await appMonitoring.setConsent(false);
 await render(<SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:400,height:800},insets:{top:24,bottom:24,left:0,right:0}}}><PrivacyRoute/></SafeAreaProvider>);
 expect(screen.getByText('Diagnostics off')).toBeVisible();
 expect(screen.getByRole('button',{name:'Back to Settings'})).toBeVisible();
 expect(screen.getByText(/Photos, recognized text, titles, search terms and file paths are excluded/)).toBeVisible();
 expect(screen.queryByRole('button',{name:'Audit checkpoint'})).toBeNull();
 await fireEvent.press(screen.getByRole('button',{name:'Allow diagnostics this session'}));
 expect(await screen.findByText('Diagnostics on for this session')).toBeVisible();
 await fireEvent.press(screen.getByRole('button',{name:'Withdraw consent'}));
 expect(await screen.findByText('Diagnostics off')).toBeVisible();
});
