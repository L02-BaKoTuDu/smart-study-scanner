import { Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { fireEvent, render, screen } from '@testing-library/react-native';
import SettingsRoute from '../../app/(tabs)/settings';
import InstructionsRoute from '../../app/instructions';

const mockPush=jest.fn(),mockBack=jest.fn();
jest.mock('expo-router',()=>({useRouter:()=>({push:mockPush,back:mockBack})}));
const metrics={frame:{x:0,y:0,width:400,height:800},insets:{top:24,bottom:24,left:0,right:0}};

test('Settings opens privacy and instructions through the real route callbacks',async()=>{
  await render(<SafeAreaProvider initialMetrics={metrics}><SettingsRoute/></SafeAreaProvider>);
  expect(screen.getByText('Smart Study Scanner')).toBeVisible();
  await fireEvent.press(screen.getByRole('button',{name:'Privacy & diagnostics'}));
  expect(mockPush).toHaveBeenLastCalledWith('/privacy');
  await fireEvent.press(screen.getByRole('button',{name:'Instructions for use'}));
  expect(mockPush).toHaveBeenLastCalledWith('/instructions');
});

test.each(['Auto-sync notes to Notion','Google Docs Lecture Transcripts'])('%s stays off after repeated activation and revisiting Settings',async(name)=>{
  const alert=jest.spyOn(Alert,'alert').mockImplementation(()=>undefined);
  const view=await render(<SafeAreaProvider initialMetrics={metrics}><SettingsRoute/></SafeAreaProvider>);
  const toggle=screen.getByRole('switch',{name});
  expect(toggle.props.value).toBe(false);
  await fireEvent(toggle,'valueChange',true);
  expect(alert).toHaveBeenLastCalledWith('Available in the next phase',expect.stringContaining('remains off and no data is synced'));
  expect(screen.getByRole('switch',{name}).props.value).toBe(false);
  await fireEvent(toggle,'valueChange',true);
  expect(alert).toHaveBeenCalledTimes(2);
  await view.unmount();
  await render(<SafeAreaProvider initialMetrics={metrics}><SettingsRoute/></SafeAreaProvider>);
  expect(screen.getAllByRole('switch').every(item=>item.props.value===false)).toBe(true);
});

test('Instructions explain local storage, OCR limitations and future integrations and return to Settings',async()=>{
  await render(<SafeAreaProvider initialMetrics={metrics}><InstructionsRoute/></SafeAreaProvider>);
  expect(screen.getByText(/OCR can make mistakes/)).toBeVisible();
  expect(screen.getByText(/Uninstalling the app or clearing app storage can remove them/)).toBeVisible();
  expect(screen.getByText(/switches remain off and do not export or upload notes/)).toBeVisible();
  await fireEvent.press(screen.getByRole('button',{name:'Back to Settings'}));
  expect(mockBack).toHaveBeenCalledTimes(1);
});
