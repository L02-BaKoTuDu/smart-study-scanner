import Constants from 'expo-constants';
import {render,screen} from '@testing-library/react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {CandidateNotice} from '../../src/bootstrap/CandidateNotice';
jest.mock('expo-constants',()=>({__esModule:true,default:{expoConfig:{extra:{releaseStage:undefined}}}}));
afterEach(()=>{Constants.expoConfig!.extra!.releaseStage=undefined;});
test('ordinary app does not show a candidate label',async()=>{
 await render(<CandidateNotice/>);expect(screen.queryByText(/PRE-INTEGRATION/)).toBeNull();
});
test('pre-integration build clearly reports unavailable OCR while retaining local capabilities',async()=>{
 Constants.expoConfig!.extra!.releaseStage='pre-integration';
 await render(<SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:400,height:800},insets:{top:24,bottom:24,left:0,right:0}}}><CandidateNotice/></SafeAreaProvider>);
 expect(screen.getByText('PRE-INTEGRATION / OCR UNAVAILABLE')).toBeVisible();
 expect(screen.getByText(/saved images and title search/)).toBeVisible();
});

test('integration build distinguishes real OCR from pending final acceptance',async()=>{
 Constants.expoConfig!.extra!.releaseStage='integration';
 await render(<SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:400,height:800},insets:{top:24,bottom:24,left:0,right:0}}}><CandidateNotice/></SafeAreaProvider>);
 expect(screen.getByText('INTEGRATION / ML KIT OCR')).toBeVisible();
 expect(screen.getByText(/monitoring off.*final acceptance pending/)).toBeVisible();
 expect(screen.queryByText(/OCR UNAVAILABLE/)).toBeNull();
});
