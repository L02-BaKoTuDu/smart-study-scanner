export const colors={ primary:'#1d4ed8',text:'#14171c',secondary:'#5c636e',surface:'#ffffff',border:'#cbd5e1',viewer:'#0e1014',success:'#047857',danger:'#b91c1c',muted:'#f1f5f9' } as const;
export const space={ xs:4,sm:8,md:12,lg:16,xl:24 } as const;
export const type={
  title:{ fontFamily:'Inter_700Bold',fontSize:24,lineHeight:32 }, compact:{ fontFamily:'Inter_700Bold',fontSize:20,lineHeight:28 },
  card:{ fontFamily:'Inter_700Bold',fontSize:14,lineHeight:20 }, body:{ fontFamily:'Inter_400Regular',fontSize:14,lineHeight:22 },
  label:{ fontFamily:'Inter_600SemiBold',fontSize:12,lineHeight:18 }, caption:{ fontFamily:'Inter_400Regular',fontSize:12,lineHeight:18 },
} as const;
