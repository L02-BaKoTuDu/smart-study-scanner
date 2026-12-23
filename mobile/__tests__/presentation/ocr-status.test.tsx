import {render,screen} from '@testing-library/react-native';
import {DocumentOcrStatus} from '../../src/features/library/ui';
import {colors} from '../../src/shared/theme/tokens';

test.each([
 ['completed','OCR completed',colors.success],['pending','OCR queued',colors.secondary],
 ['processing','Recognizing text',colors.secondary],['no_text','No text found',colors.secondary],['failed','OCR failed',colors.danger],
] as const)('OCR %s is readable with the correct semantic tone, without changing the outcome',async(state,label,color)=>{
 await render(<DocumentOcrStatus state={state}/>);
 expect(screen.getByText(label)).toBeVisible();expect(screen.getByText(label)).toHaveStyle({color});
 if(state!=='completed')expect(screen.queryByText('OCR completed')).toBeNull();
});
