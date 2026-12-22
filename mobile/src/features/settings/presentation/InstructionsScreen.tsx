import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../../shared/ui/Screen';
import { ActionButton } from '../../../shared/ui/Feedback';
import { colors, space, type } from '../../../shared/theme/tokens';

const sections=[
  ['1. Capture or choose study material','In Library, tap Document. Use Camera for one photo or Gallery to choose one or several images. Camera permission is needed only for taking photos. Keep the page flat, well lit and in focus.'],
  ['2. Review and save','Check the image, crop or rotate if needed, enter a title and choose a subject. Save stores a private copy on this device. For a batch, review the selected images and follow the import progress.'],
  ['3. Wait for offline OCR','Recognition starts after saving. Keep the app open for progress; interrupted work can recover when you return. Photos remain viewable while OCR is pending or failed. Use Retry when offered. A blank image may have no text.'],
  ['4. Find and organize','Search matches titles and recognized text. Combine keywords, choose a subject or date filter, then open a result. In Subjects, open a subject to find its documents. Preview offers document actions such as rename, move and delete.'],
  ['5. Read, zoom and copy','Open Preview to view the saved photo and OCR text. Open the image viewer to pinch to zoom and drag. Copy recognized text when available. Check names, numbers and Vietnamese accents against the photo: OCR can make mistakes.'],
  ['6. Catalog and diagnostics','Catalog needs an internet connection to load shared subject suggestions. Technical diagnostics start automatically when the app opens. Settings → Privacy information explains the data collected. Photos, recognized text, titles, search terms and file paths are excluded. Offline logs may be dropped.'],
  ['7. Keep your study material safe','This version stores documents on this device. Uninstalling the app or clearing app storage can remove them. Cloud Sync & Integrations are planned for the next phase; the switches remain off and do not export or upload notes.'],
] as const;

export function InstructionsScreen({onBack}:{onBack:()=>void}) {
  return <Screen><ScrollView contentContainerStyle={s.content}>
    <ActionButton label="Back to Settings" onPress={onBack}/>
    <Text accessibilityRole="header" style={s.title}>Instructions for use</Text>
    {sections.map(([title,body])=><View key={title} style={s.section}><Text accessibilityRole="header" style={s.heading}>{title}</Text><Text style={s.body}>{body}</Text></View>)}
  </ScrollView></Screen>;
}
const s=StyleSheet.create({content:{padding:space.lg,paddingBottom:space.xl*2,gap:space.xl},title:{...type.title,color:colors.text},section:{gap:space.sm},heading:{...type.card,color:colors.text},body:{...type.body,color:colors.text}});
