import { Modal, ScrollView, StyleSheet } from 'react-native';
import { Screen } from '../../../shared/ui/Screen';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';

/** Acknowledges an actual successful write; Android Back dismisses to the list. */
export function SubjectSavedFeedback({name,onClose}:{name:string;onClose:()=>void}){
  return <Modal visible animationType="fade" onRequestClose={onClose}>
    <Screen><ScrollView contentContainerStyle={s.content}>
      <Feedback title="Subject saved" icon="check" tone="success" message={`Changes to ${name} are saved. Documents keep their assigned subject.`}/>
      <ActionButton label="View subjects" onPress={onClose}/>
    </ScrollView></Screen>
  </Modal>;
}
const s=StyleSheet.create({content:{padding:16,paddingTop:72,gap:16}});
