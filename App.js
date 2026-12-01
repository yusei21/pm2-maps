import React, {useState,useEffect,useRef,useMemo} from 'react';
import {View,Text,StyleSheet,TouchableOpacity,TextInput,FlatList,Linking,ActivityIndicator,Alert} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import MapView,{Marker,Callout} from 'react-native-maps';
import * as Location from 'expo-location';

const CENTER={latitude:-2.53,longitude:-44.30,latitudeDelta:0.15,longitudeDelta:0.15};
const UNITS=[
{id:'1',name:'Delegacia Especial da Mulher',type:'Mulher'},
{id:'2',name:'1º Distrito Policial',type:'Civil'},
{id:'3',name:'Delegacia de Roubos e Furtos',type:'Especializada'},
{id:'4',name:'Delegacia de Polícia Civil',type:'Civil'},
];
const query=u=>u.name+', São Luís, Maranhão, Brasil';
const distance=(a,b)=>{const rad=x=>x*Math.PI/180;const dlat=rad(b.latitude-a.latitude),dlon=rad(b.longitude-a.longitude);const h=Math.sin(dlat/2)**2+Math.cos(rad(a.latitude))*Math.cos(rad(b.latitude))*Math.sin(dlon/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)));};
function Main(){
 const map=useRef(null);
 const [position,setPosition]=useState(null),[units,setUnits]=useState(UNITS),[filter,setFilter]=useState('Todas'),[search,setSearch]=useState(''),[selected,setSelected]=useState(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('Autorize a localização para buscar unidades no mapa.'),[satellite,setSatellite]=useState(false);
 const locate=async()=>{setBusy(true);try{
 const p=await Location.requestForegroundPermissionsAsync();if(p.status!=='granted'){setMessage('Permissão negada. Você pode pesquisar unidades e abrir o mapa externo.');return;}
 try{const current=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});setPosition(current.coords);}catch{}
 let found=[];for(const u of UNITS){try{const results=await Location.geocodeAsync(query(u));const c=results[0];found.push(c&&Math.abs(c.latitude-CENTER.latitude)<0.2&&Math.abs(c.longitude-CENTER.longitude)<0.2?{...u,coords:{latitude:c.latitude,longitude:c.longitude}}:u);}catch{found.push(u);}}
 setUnits(found);setMessage('Resultados de busca aproximados. Confira a unidade no mapa externo.');
 }catch{setMessage('Não foi possível obter a localização. Tente novamente.');}finally{setBusy(false);}};
 useEffect(()=>{locate();},[]);
 const visible=useMemo(()=>units.filter(u=>(filter==='Todas'||u.type===filter)&&u.name.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>position?(a.coords?distance(position,a.coords):Infinity)-(b.coords?distance(position,b.coords):Infinity):0),[units,filter,search,position]);
 const choose=u=>{setSelected(u);if(u.coords)map.current?.animateToRegion({...u.coords,latitudeDelta:.018,longitudeDelta:.018},450);};
 const route=u=>Linking.openURL('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query(u))).catch(()=>Alert.alert('Não foi possível abrir o mapa'));
 const nearest=visible.find(u=>u.coords);
 return <SafeAreaView style={s.root}>
 <View style={s.header}><Text style={s.brand}>Delegacia Fácil</Text><Text style={s.sub}>Encontre unidades policiais em São Luís</Text></View>
 <TextInput style={s.input} placeholder="Buscar delegacia" placeholderTextColor="#64748b" value={search} onChangeText={setSearch}/>
 <View style={s.filters}>{['Todas','Civil','Mulher','Especializada'].map(f=><TouchableOpacity key={f} onPress={()=>setFilter(f)} style={[s.chip,filter===f&&s.active]}><Text style={{color:filter===f?'white':'#183451',fontSize:12,fontWeight:'600'}}>{f}</Text></TouchableOpacity>)}</View>
 <View style={s.mapWrap}><MapView ref={map} style={StyleSheet.absoluteFillObject} initialRegion={CENTER} showsUserLocation={!!position} mapType={satellite?'satellite':'standard'}>{visible.filter(u=>u.coords).map(u=><Marker key={u.id} coordinate={u.coords} pinColor={u.type==='Mulher'?'#9333ea':'#164e83'} onPress={()=>setSelected(u)}><Callout><Text>{u.name}</Text></Callout></Marker>)}</MapView>
 <View style={s.mapButtons}><TouchableOpacity style={s.control} onPress={()=>position?map.current?.animateToRegion({latitude:position.latitude,longitude:position.longitude,latitudeDelta:.025,longitudeDelta:.025}):locate()}><Text>Minha localização</Text></TouchableOpacity><TouchableOpacity style={s.control} onPress={()=>setSatellite(v=>!v)}><Text>{satellite?'Mapa':'Satélite'}</Text></TouchableOpacity></View></View>
 <View style={s.panel}><Text style={s.heading}>Unidades policiais</Text><Text style={s.note}>{message}</Text>{busy&&<ActivityIndicator color="#2563eb"/>}
 {position&&nearest&&<TouchableOpacity onPress={()=>choose(nearest)}><Text style={s.link}>Ver unidade estimada mais próxima</Text></TouchableOpacity>}
 {selected&&<View style={s.detail}><Text style={s.name}>{selected.name}</Text><Text style={s.note}>{selected.type} · São Luís, MA</Text><TouchableOpacity style={s.primary} onPress={()=>route(selected)}><Text style={s.white}>Abrir no Google Maps</Text></TouchableOpacity><TouchableOpacity onPress={()=>setSelected(null)}><Text style={s.link}>Fechar detalhes</Text></TouchableOpacity></View>}
 <FlatList data={visible} keyExtractor={u=>u.id} ListEmptyComponent={<Text style={s.note}>Nenhuma unidade encontrada.</Text>} renderItem={({item:u})=><TouchableOpacity style={s.item} onPress={()=>choose(u)}><View style={{flex:1}}><Text style={s.name}>{u.name}</Text><Text style={s.note}>{u.type}{position&&u.coords?' · '+distance(position,u.coords).toFixed(1)+' km em linha reta':''}</Text></View><Text style={s.link}>Ver</Text></TouchableOpacity>}/>
 <TouchableOpacity style={s.emergency} onPress={()=>Alert.alert('Emergência','Ligar para 190?',[{text:'Cancelar',style:'cancel'},{text:'Ligar',onPress:()=>Linking.openURL('tel:190').catch(()=>Alert.alert('Não foi possível abrir o telefone'))}])}><Text style={{color:'#b91c1c',fontWeight:'700'}}>Emergência · 190</Text></TouchableOpacity></View>
 </SafeAreaView>;
}
export default function App(){return <SafeAreaProvider><Main/></SafeAreaProvider>}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#f1f5f9'},header:{backgroundColor:'#142c48',padding:20},brand:{fontSize:26,fontWeight:'800',color:'white'},sub:{color:'#cbd5e1',marginTop:4},input:{backgroundColor:'white',margin:12,padding:12,borderRadius:12,color:'#142c48'},filters:{flexDirection:'row',flexWrap:'wrap',gap:6,paddingHorizontal:12,paddingBottom:10},chip:{paddingVertical:8,paddingHorizontal:10,borderRadius:20,backgroundColor:'#e2e8f0'},active:{backgroundColor:'#142c48'},mapWrap:{flex:1,minHeight:180},mapButtons:{position:'absolute',right:10,bottom:10,gap:6},control:{backgroundColor:'white',padding:10,borderRadius:8},panel:{flex:1,padding:14,backgroundColor:'white'},heading:{fontSize:20,fontWeight:'800',color:'#142c48'},note:{fontSize:12,color:'#64748b',marginVertical:3},link:{color:'#2563eb',fontWeight:'600',paddingVertical:6},item:{flexDirection:'row',alignItems:'center',paddingVertical:12,borderBottomWidth:1,borderColor:'#e2e8f0'},name:{fontWeight:'700',color:'#142c48'},detail:{backgroundColor:'#f1f5f9',padding:12,borderRadius:10},primary:{backgroundColor:'#142c48',padding:10,borderRadius:8,alignItems:'center',marginTop:6},white:{color:'white',fontWeight:'700'},emergency:{padding:10,alignItems:'center',backgroundColor:'#fef2f2',borderRadius:10}});