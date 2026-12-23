import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppBindings } from '../AppBindings';
import { LibraryGrid } from '../../features/library/ui';
import { useSearchModel, DateRangeSheet } from '../../features/search/ui';
import { formatDay } from '../../features/search';
import { Icon } from '../../shared/ui/Icon';
import { colors, type } from '../../shared/theme/tokens';

/** Compose public feature ports here; Library and Search retain acyclic imports. */
export function LibrarySearchRoute(){
  const {library,search,images,telemetry,monotonic}=useAppBindings(),router=useRouter();
  const model=useSearchModel({search:search.documents,subjectQueries:library.subjectQueries,subscribe:library.subscribe,telemetry,monotonic});
  const [dateSheet,setDateSheet]=useState(false);
  const {fontScale,width}=useWindowDimensions();
  const hasDates=!!(model.applied.from||model.applied.to);
  const dateLabel=hasDates?`${model.applied.from?formatDay(model.applied.from):'Any'} – ${model.applied.to?formatDay(model.applied.to):'Any'}`:'Date';
  const now=new Date();
  const toolbar=<View style={s.toolbar}>
    <View style={[s.tools,(fontScale>1.3||width<360)&&s.stacked]}>
      <View style={s.field}><Icon name="search" size={20}/><TextInput accessibilityLabel="Search documents" placeholder="Search documents" placeholderTextColor={colors.secondary} style={s.input}
        autoCorrect={false} maxLength={200} returnKeyType="search" value={model.draft.query} onChangeText={model.setQuery} onSubmitEditing={model.apply}/>
        {!!model.draft.query&&<Pressable accessibilityRole="button" accessibilityLabel="Clear query" onPress={model.clearQuery} style={s.clear}><Text style={s.clearText}>×</Text></Pressable>}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={hasDates?`Date filter: ${dateLabel}`:'Date'} accessibilityState={{selected:hasDates}} onPress={()=>{Keyboard.dismiss();setDateSheet(true);}} style={[s.date,hasDates&&s.active]}>
        <Icon name="calendar" size={20} color={hasDates?colors.primary:colors.text}/><Text style={[s.dateText,hasDates&&s.activeText]}>Date</Text>
      </Pressable>
    </View>
    {hasDates&&<View><Text style={s.range}>{dateLabel}</Text><Pressable accessibilityRole="button" accessibilityLabel="Clear dates" onPress={model.clearDates} style={s.clearDates}><Text style={s.activeText}>Clear dates</Text></Pressable></View>}
  </View>;
  return <>
    <LibraryGrid state={model.state} retry={model.retry} more={model.more} images={images} toolbar={toolbar}
      filtered={!!model.applied.query.trim()||hasDates} onAdd={()=>router.push('/capture')} onOpen={id=>router.push({pathname:'/preview',params:{id}})}/>
    {dateSheet&&<DateRangeSheet visible criteria={model.applied} today={{year:now.getFullYear(),month:now.getMonth(),day:now.getDate()}}
      onCancel={()=>{model.cancelFilters();setDateSheet(false);}} onApply={(from,to)=>{model.applyDates(from,to);setDateSheet(false);}}/>}
  </>;
}
const s=StyleSheet.create({toolbar:{paddingHorizontal:16,paddingBottom:12},tools:{flexDirection:'row',gap:8,alignItems:'flex-start'},stacked:{flexDirection:'column',alignItems:'stretch'},
  field:{flex:1,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:colors.border,borderRadius:8,paddingLeft:12,minHeight:48},input:{...type.body,color:colors.text,flex:1,minHeight:48,paddingHorizontal:8,paddingVertical:10},
  clear:{minWidth:48,minHeight:48,alignItems:'center',justifyContent:'center'},clearText:{...type.compact,color:colors.secondary},
  date:{minHeight:48,maxWidth:'100%',flexShrink:1,padding:12,borderWidth:1,borderColor:colors.border,borderRadius:8,flexDirection:'row',alignItems:'center',gap:8},
  dateText:{...type.body,color:colors.text,flexShrink:1},range:{...type.caption,color:colors.primary,paddingTop:8},active:{borderColor:colors.primary,backgroundColor:colors.muted},activeText:{...type.body,color:colors.primary},clearDates:{minHeight:48,justifyContent:'center',alignSelf:'flex-start'}});
