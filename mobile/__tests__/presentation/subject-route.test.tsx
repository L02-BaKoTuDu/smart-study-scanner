import {fireEvent,render,screen} from '@testing-library/react-native';
import SubjectDocumentsRoute from '../../app/(tabs)/subjects/[id]';

const mockRouter={canGoBack:jest.fn(),back:jest.fn(),replace:jest.fn(),dismissTo:jest.fn(),push:jest.fn()};
jest.mock('expo-router',()=>({useLocalSearchParams:()=>({id:'synthetic-subject'}),useRouter:()=>mockRouter}));
jest.mock('../../src/bootstrap/AppBindings',()=>({useAppBindings:()=>({library:{},images:{}})}));
jest.mock('../../src/features/library/ui',()=>{
  const {Button}=jest.requireActual<typeof import('react-native')>('react-native');
  return {SubjectDocumentsScreen:({onBack}:{onBack:()=>void})=><Button title="Back to Subjects" onPress={onBack}/>};
});

test.each([true,false])('Subject parent back reaches the index even when global history exists: %s',async canGoBack=>{
  mockRouter.canGoBack.mockReturnValue(canGoBack);
  await render(<SubjectDocumentsRoute/>);
  await fireEvent.press(screen.getByRole('button',{name:'Back to Subjects'}));
  expect(mockRouter.dismissTo).toHaveBeenCalledWith('/subjects');
  expect(mockRouter.back).not.toHaveBeenCalled();
  expect(mockRouter.replace).not.toHaveBeenCalled();
});
