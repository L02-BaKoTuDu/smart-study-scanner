import { Text, View } from 'react-native';
import { Screen } from '../../src/shared/ui/Screen';
import { Feedback } from '../../src/shared/ui/Feedback';
import { colors, type } from '../../src/shared/theme/tokens';
export default function SearchRoute() { return <Screen><View style={{ padding:16 }}><Text accessibilityRole="header" style={{ ...type.title,color:colors.text }}>Search</Text></View><Feedback title="Search isn't available yet" message="You can browse your saved documents in Library." /></Screen>; }
