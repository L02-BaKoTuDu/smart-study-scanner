import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { CatalogSource, CatalogError } from '../domain/Catalog';
import type { CatalogSubject, SubjectImporter } from '../../library';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconButton } from '../../../shared/ui/IconButton';
import { ActionButton } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';

const messages:Record<CatalogError,string> = {
  Offline:'Could not connect. Check your connection and retry.',
  Timeout:'The server took too long to respond. Retry when ready.',
  Server:'The subject service is unavailable. Try again later.',
  InvalidResponse:'The server returned an unsupported subject list.',
  Unavailable:'The subject service is not configured.',
  Cancelled:'Request cancelled.',
};
export function CatalogScreen({source,importer,onBack}: {source:CatalogSource;importer:SubjectImporter;onBack():void}) {
  const [items,setItems]=useState<readonly CatalogSubject[]|null>(null);
  const [selected,setSelected]=useState<ReadonlySet<string>>(new Set());
  const [loading,setLoading]=useState(false),[importing,setImporting]=useState(false);
  const [error,setError]=useState<string|null>(null),[message,setMessage]=useState<string|null>(null);
  const request=useRef<AbortController|null>(null),alive=useRef(true),busy=useRef(false);
  const generation=useRef(0);
  async function load(){
    if(busy.current)return;
    request.current?.abort();
    const controller=new AbortController();request.current=controller;
    const token=++generation.current;
    setLoading(true);setError(null);
    try{
      const result=await source.load(controller.signal);
      if(!alive.current || token!==generation.current)return;
      if(result.ok){setItems(result.value);setSelected(new Set());}
      else if(result.error!=='Cancelled')setError(messages[result.error]);
    }catch{if(alive.current && token===generation.current)setError(messages.Offline);}
    finally{if(alive.current && token===generation.current)setLoading(false);}
  }
  useEffect(()=>{alive.current=true;void load();return()=>{alive.current=false;generation.current++;request.current?.abort();};},[source]);
  async function importSelected(){
    if(busy.current || loading || !items)return;
    const choices=items.filter(item=>selected.has(item.externalId));
    if(!choices.length)return;
    busy.current=true;setImporting(true);setError(null);setMessage(null);
    try{
      const result=await importer.importSubjects(choices);
      if(!alive.current)return;
      if(result.ok){
        setMessage(result.value.imported ? `Imported ${result.value.imported} subject${result.value.imported===1?'':'s'}. They are available offline.` : 'These subjects are already available in your Library.');
        setSelected(new Set());
      }else setError(result.error.code==='StorageFull'?'Storage is full. Free space and retry.':'Could not import subjects. Your selection is kept. Retry when ready.');
    }catch{if(alive.current)setError('Could not confirm import. Retry safely with the same selection.');}
    finally{busy.current=false;if(alive.current)setImporting(false);}
  }
  return <SafeAreaView edges={['top','bottom','left','right']} style={s.screen}>
    <View style={s.header}><IconButton name="back" label="Back to Subjects" disabled={importing} onPress={onBack}/><Text accessibilityRole="header" style={s.title}>Sample subjects</Text></View>
    {error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    {message && <Text accessibilityRole="alert" style={s.body}>{message}</Text>}
    {loading && <Text style={s.body}>Loading sample subjects…</Text>}
    <FlatList data={items??[]} keyExtractor={item=>item.externalId} contentContainerStyle={s.list}
      ListEmptyComponent={!loading && items!==null ? <Text style={s.body}>No sample subjects are available.</Text> : undefined}
      renderItem={({item})=><Pressable accessibilityRole="checkbox" accessibilityLabel={item.name}
        accessibilityState={{checked:selected.has(item.externalId),disabled:importing||loading}} disabled={importing||loading}
        style={[s.row,selected.has(item.externalId)&&s.selected]} onPress={()=>{
          setMessage(null);setSelected(previous=>{const next=new Set(previous);if(next.has(item.externalId))next.delete(item.externalId);else next.add(item.externalId);return next;});
        }}>
        <Text style={s.name}>{item.name}</Text><Text style={s.body}>{item.code}</Text>
        {!!item.description && <Text style={s.body}>{item.description}</Text>}
      </Pressable>}/>
    <View style={s.footer}>
      <ActionButton label={importing?'Importing…':`Import selected (${selected.size})`} disabled={loading||importing||!selected.size} onPress={()=>{void importSelected();}}/>
      <ActionButton label={error && !items?'Retry':'Refresh subjects'} disabled={loading||importing} onPress={()=>{void load();}}/>
    </View>
  </SafeAreaView>;
}
const s=StyleSheet.create({
  screen:{flex:1,backgroundColor:colors.surface},
  header:{padding:8,flexDirection:'row',alignItems:'center',gap:8},
  title:{...type.compact,color:colors.text,flex:1},name:{...type.card,color:colors.text},
  body:{...type.body,color:colors.secondary,padding:8},error:{...type.body,color:colors.danger,padding:12},
  list:{padding:16,gap:12},row:{padding:12,minHeight:64,borderWidth:1,borderColor:colors.border,borderRadius:8},
  selected:{borderColor:colors.primary,backgroundColor:colors.muted},footer:{padding:12,gap:8},
});
