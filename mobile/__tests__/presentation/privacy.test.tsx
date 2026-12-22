import {SafeAreaProvider} from 'react-native-safe-area-context';
import {render,screen} from '@testing-library/react-native';
import PrivacyRoute from '../../app/privacy';
jest.mock('expo-router',()=>({useRouter:()=>({back:jest.fn()})}));
jest.mock('../../src/bootstrap/monitoring',()=>{
 const state={enabled:true,ready:true,busy:false,error:false};
 return {appMonitoring:{subscribe:()=>()=>undefined,getSnapshot:()=>state},
 monitoringAuditEnabled:false,flushMonitoringAudit:jest.fn()};
});

test('privacy informs users of automatic diagnostics without opt-in or withdrawal controls',async()=>{
 await render(<SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:400,height:800},insets:{top:24,bottom:24,left:0,right:0}}}><PrivacyRoute/></SafeAreaProvider>);
 expect(screen.getByText('Technical diagnostics active')).toBeVisible();
 expect(screen.getByRole('button',{name:'Back to Settings'})).toBeVisible();
 expect(screen.getByText(/Photos, recognized text, titles, search terms and file paths are excluded/)).toBeVisible();
 expect(screen.getByText(/Diagnostics cannot be switched off/)).toBeVisible();
 expect(screen.queryByRole('button',{name:'Allow diagnostics this session'})).toBeNull();
 expect(screen.queryByRole('button',{name:'Withdraw consent'})).toBeNull();
 expect(screen.queryByRole('button',{name:'Keep diagnostics off'})).toBeNull();
 expect(screen.queryByRole('button',{name:'Audit checkpoint'})).toBeNull();
});
