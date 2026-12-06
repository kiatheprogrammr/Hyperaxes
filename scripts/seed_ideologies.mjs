// Group base vector + sparse overrides "axis:value". Seed values are editorial estimates; review before release.
import fs from 'fs';
const G={FarLeft:[50,40,45,60,5,8,8,45,25,10,30,45,45,45,55,50],Socialism:[45,30,35,35,25,25,20,45,35,25,40,45,35,40,50,40],Liberalism:[40,25,30,25,70,70,60,45,35,30,45,40,35,40,30,45],Centrism:[50,35,45,35,50,50,50,50,50,45,50,50,45,50,50,50],Conservatism:[50,45,55,45,65,60,65,55,70,60,60,60,60,65,50,55],Reactionary:[60,70,60,65,60,60,70,60,90,85,75,75,60,70,65,60],FarRight:[70,75,75,80,55,50,75,50,80,60,85,60,75,85,75,65],ThirdPosition:[75,70,70,70,40,35,50,55,75,55,80,65,70,85,85,60],Libertarianism:[20,25,10,15,95,95,85,40,40,25,40,30,25,45,15,20],Anarchism:[5,5,5,5,35,40,20,55,25,15,30,50,15,40,40,15]};
const L=`FarLeft|Marxism-Leninism|H|0:85,1:60,2:70,3:75
FarLeft|Maoism|H|0:85,7:20,8:45,13:70
FarLeft|Trotskyism|H|0:70,1:35,2:50,12:30,13:15
FarLeft|Council Communism|H|0:15,1:5,2:15,3:20
FarLeft|Left Communism|H|0:40,1:10,13:10
FarLeft|Luxemburgism|H|0:40,1:10,2:20
FarLeft|Stalinism|H|0:95,1:90,2:90,3:95,12:75
FarLeft|Hoxhaism|H|0:90,1:85,8:60,9:5,13:70
Socialism|Democratic Socialism|C|1:10,2:25,3:15,5:30
Socialism|Social Democracy|C|4:40,5:40,6:30
Socialism|Nordic Social Democracy|C|0:50,4:45,5:50,6:30,13:35,14:30
Socialism|Eco-Socialism|C|4:10,5:25,7:90,11:60
Socialism|Market Socialism|C|4:15,5:50
Socialism|Fabianism|H|0:60,1:30,3:30
Socialism|Third Way|C|4:55,5:60,6:50
Liberalism|Classical Liberalism|Cl|0:30,2:20,5:75,6:65
Liberalism|Social Liberalism|C|4:50,5:45,6:35
Liberalism|Ordoliberalism|C|0:35,2:35,3:30,5:60,6:50
Liberalism|Neoliberalism|C|4:80,5:80,13:30,14:20
Liberalism|Liberal Internationalism|C|12:40,13:20,15:75
Liberalism|Progressive Liberalism|C|5:45,8:10,10:15
Liberalism|Cosmopolitan Liberalism|C|10:10,13:10,14:15
Centrism|Radical Centrism|C|
Centrism|Technocracy|C|1:60,2:55,3:60,11:20
Centrism|Christian Democracy|C|4:50,5:50,6:40,8:60,9:55
Centrism|Civic Republicanism|Cl|1:15,3:15,9:20
Conservatism|One-Nation Conservatism|H|0:55,4:50,5:50,6:50
Conservatism|Burkean Conservatism|Cl|0:35,3:30,8:75
Conservatism|Fiscal Conservatism|C|4:80,5:75,6:70
Conservatism|Neoconservatism|C|8:60,12:85,13:60,15:90
Conservatism|National Conservatism|C|8:75,10:75,13:85,14:75
Conservatism|Paleoconservatism|C|10:80,12:50,13:85,14:75,15:10
Conservatism|Gaullism|H|0:80,1:50,3:55,13:80,14:55
Reactionary|Monarchism|Cl|1:90,3:80
Reactionary|Integralism|C|0:55,1:60,2:55,3:55,4:55,5:50,6:60,8:92,9:98,10:70,12:55,13:55,14:50,15:50
Reactionary|Ultramontanism|H|0:90,1:80,2:70,3:75,8:99,9:100,13:25,15:45
Reactionary|Traditionalism|C|1:85,8:100,9:80,11:80
Reactionary|Neoreaction|C|1:95,4:75,5:80,11:20
Reactionary|Carlism|H|0:15,1:75,8:98,9:95
FarRight|Fascism|H|0:85,1:95,2:90,3:95,12:95,14:85,15:85
FarRight|Nazism|H|1:100,2:100,10:100,12:100
FarRight|Falangism|H|1:90,9:75,15:80
FarRight|Identitarianism|C|0:20,10:95,12:60,13:90
FarRight|Right-Wing Populism|C|1:50,3:60,10:85,13:85,14:75
ThirdPosition|Strasserism|H|1:70,2:70,3:70,4:30,5:30,6:40,8:80,10:85,12:70,13:85,14:80
ThirdPosition|Distributism|H|0:15,4:55,5:55,6:30,7:70,8:80,9:70
ThirdPosition|National Syndicalism|H|0:75,1:85,2:80,3:80,4:30,5:35,8:80,9:70,10:80,12:80,13:85,14:80
ThirdPosition|Peronism|H|0:70,1:60,4:35,6:30,14:75
Libertarianism|Minarchism|C|0:10,2:15,3:15
Libertarianism|Anarcho-Capitalism|C|0:2,1:10,2:2,3:5,4:99,5:99,6:98,8:55,9:45,12:30
Libertarianism|Agorism|C|0:3,1:5,2:2,3:3,4:80,5:97,6:70,8:20,9:10,10:25,11:10,12:5,14:5,15:3
Libertarianism|Objectivism|C|6:98,7:20,8:30,9:5
Libertarianism|Left-Libertarianism|C|4:30,5:60,6:30
Libertarianism|Paleolibertarianism|C|8:65,9:40,10:65
Libertarianism|Georgism|Cl|0:35,2:30,3:30,4:45,5:70,6:45,8:45,10:40,12:30,13:30,14:10
Anarchism|Mutualism|H|4:25,5:55
Anarchism|Platformism|H|0:30,1:5,2:10,3:15,4:10,5:15,13:10
Anarchism|Anarcho-Communism|H|4:3,5:5,6:3
Anarchism|Anarcho-Syndicalism|H|0:10,4:5,5:20,6:20,8:20,13:15,14:25
Anarchism|Individualist Anarchism|Cl|4:60,5:75
Anarchism|Green Anarchism|C|4:20,7:98,11:90
Anarchism|Insurrectionary Anarchism|C|0:3,1:2,2:2,3:2,4:10,5:5,6:3,7:75,8:5,9:3,11:70,12:20,13:5,14:5,15:3
FarLeft|Titoism|H|0:35,1:55,2:55,3:60,13:60
FarLeft|Juche|H|0:90,1:90,2:95,3:90,10:80,13:100,14:90
FarLeft|Bordigism|H|0:60,1:55,13:20
FarLeft|Autonomism|C|0:10,1:5,2:15
FarLeft|Eurocommunism|H|1:25,2:30,3:25,4:20,5:25
FarLeft|Socialism with Chinese Characteristics|C|0:85,1:85,2:85,4:45,5:45,13:85
Socialism|Christian Socialism|H|8:60,9:55
Socialism|Guild Socialism|H|0:20,4:15,5:35
Socialism|Libertarian Socialism|C|0:10,1:10,2:10,3:10
Socialism|Democratic Confederalism|C|0:5,1:5,4:20,7:70,10:10
Socialism|Arab Socialism|H|0:75,1:75,8:60,9:40,13:85
Socialism|Ujamaa|H|0:60,1:60,7:60
Socialism|Labourism|H|8:45
Liberalism|Whig Liberalism|H|1:45,3:30,4:70
Liberalism|New Liberalism|H|0:30,3:20,4:55,5:50,6:40,8:45,12:50,13:55,15:50
Liberalism|Green Liberalism|C|5:50,7:75
Liberalism|Liberal Nationalism|H|10:55,13:70
Liberalism|Rawlsian Liberalism|C|0:35,3:15,4:45,5:40,6:20,8:30,9:20,10:30,12:30,15:30
Liberalism|Transhumanism|C|7:20,8:5,11:3
Centrism|Social Market Economy|C|0:30,3:25,4:50,5:55,6:40,8:55,9:45,10:50,13:40,14:45
Centrism|Green Politics|C|4:40,5:45,6:35,7:85,13:45
Centrism|Consociationalism|C|0:15,1:20,10:25
Centrism|Agrarianism|H|4:45,7:70,8:65,13:65,14:60
Liberalism|American Progressivism|H|1:55,3:45,5:40,8:30
Centrism|Developmentalism|H|0:70,5:35,7:15,13:65,14:65
Centrism|Kemalism|H|0:85,1:65,8:30,9:10,13:80
Conservatism|Liberal Conservatism|C|4:70,5:65,8:55
Conservatism|Social Conservatism|C|8:85,9:70
Conservatism|Christian Right|C|8:85,9:85,12:70
Conservatism|Thatcherism|C|0:75,2:62,4:85,5:85,6:75,8:65,12:75,13:70,14:25
Conservatism|Authoritarian Conservatism|H|1:70,2:70,3:65,8:80
Reactionary|Legitimism|H|0:35,1:85,3:70,4:65,5:55,6:75,8:97,9:90,10:85,13:80,14:70
Reactionary|Islamism|C|0:60,1:75,2:80,3:80,4:50,5:45,6:40,8:90,9:100,10:60,12:70,13:40,14:55,15:55
Reactionary|Catholic Traditionalism|C|0:30,1:55,2:45,3:45,4:60,5:50,6:60,7:60,8:98,9:98,11:80,12:40,13:70
Reactionary|Absolute Monarchism|H|1:98,3:98,8:90
FarRight|Francoism|H|0:90,1:90,2:90,3:90,9:85,12:80
FarRight|Salazarism|H|1:85,2:85,4:60,5:50,9:80
FarRight|Ethnonationalism|C|10:98,13:90
FarRight|Clerical Fascism|H|9:95
ThirdPosition|Corporatism|H|1:75,4:55,5:35,6:50
ThirdPosition|Solidarism|H|0:45,1:30,2:35,3:30,4:45,5:45,6:35,8:60,9:55,10:60,12:45,13:55,14:50
ThirdPosition|Nasserism|H|0:80,1:70,4:30,9:40,13:90
ThirdPosition|Ba'athism|H|0:90,1:80,4:30,5:30,9:30,13:85
ThirdPosition|National Bolshevism|H|0:80,1:85,2:80,3:85,4:5,5:5,6:5,8:55,9:30,10:80,13:90,12:70
ThirdPosition|Pan-Africanism|H|0:50,10:25,13:30,14:60
ThirdPosition|Eurasianism|C|1:80,9:70,10:70,13:85,15:75
Libertarianism|Geolibertarianism|C|0:15,4:40,5:70,6:50
Libertarianism|Libertarian Conservatism|C|4:95,5:90,8:65
Libertarianism|Techno-Libertarianism|C|2:5,11:5
Libertarianism|Crypto-Anarchism|C|0:3,2:2,4:80,11:5
Anarchism|Collectivist Anarchism|H|0:5,4:25,5:50,6:40,8:30,13:35
Anarchism|Christian Anarchism|H|8:45,9:60,12:2
Anarchism|Anarcho-Pacifism|H|2:15,3:20,4:30,5:35,6:20,7:60,8:40,9:35,12:1,13:25,15:2
Anarchism|Anarcha-Feminism|C|8:5,10:15
Anarchism|Post-Left Anarchism|C|2:3,3:3,4:40,5:50,6:35,7:60,8:3,9:3,10:5,11:50,12:5,13:20
Anarchism|Social Ecology|C|0:10,4:15,5:25,7:90
FarLeft|Situationism|H|0:5,1:5,2:10,3:10,4:15,5:25,8:2,9:3,11:55
Socialism|Left Nationalism|C|10:60,13:75,14:60,4:30,5:30,6:20
Socialism|Municipal Socialism|H|0:10,1:25,3:25,4:25,5:40,6:25,8:40,13:30
Liberalism|Radicalism|H|1:20,8:25,9:10,12:40
Liberalism|Cultural Liberalism|C|8:5,9:10,10:15,4:65,5:65
Liberalism|Bleeding-Heart Libertarianism|C|0:15,4:75,5:80,6:50,8:20
Centrism|Populist Centrism|C|1:30,3:35,4:55,5:55,6:55,8:55,10:60,13:60,14:55
Conservatism|Christian Nationalism|C|8:85,9:90,10:85,13:85
Conservatism|Localism|C|0:10,13:60
Conservatism|Blue Labour|C|4:40,5:40,8:70,10:70,14:60
Reactionary|Feudalism|H|0:5,1:95,3:85,8:95,9:85,14:90
Reactionary|Slavophilism|H|1:80,8:90,9:85,10:70,13:85
FarRight|Ultranationalism|C|0:80,1:80,2:80,10:95,12:90,13:98,14:85,15:75
FarRight|Authoritarian Populism|C|1:65,3:70,10:75,13:75
ThirdPosition|Gaddafism|H|0:10,1:60,4:30,9:40,13:80
ThirdPosition|Social Credit|H|4:40,5:35,6:25,8:60,10:60
Anarchism|Egoist Anarchism|H|4:55,5:70,8:3,9:2,10:20
Anarchism|Anarcho-Naturism|H|7:90,8:30,11:70,12:5
FarLeft|Marxist Humanism|H|0:20,1:10,2:20,3:20,4:5,5:10,8:20,9:10,12:20,13:15
FarLeft|Third-Worldism|C|0:60,1:50,8:40,10:20,12:50,13:85,14:70
Socialism|Utopian Socialism|H|0:15,4:15,5:25,7:60,8:40,12:10
Socialism|Agrarian Socialism|H|4:35,7:60,8:55,14:60
Socialism|Bolivarianism|C|0:70,1:55,4:30,5:25,10:20,13:85,14:75
Liberalism|Republican Laïcité|C|0:80,8:40,9:2,10:60
Centrism|Deliberative Democracy|C|1:2,2:20,3:20,5:50,6:40,13:35
Centrism|Sortition Democracy|C|1:3,2:25,3:30,6:30,10:35
Conservatism|Confucian Conservatism|H|1:70,3:50,8:85,12:35,13:70
Reactionary|Caesarism|H|1:90,2:75,3:90,12:80
FarRight|Neo-Fascism|C|0:75,1:85,2:85,3:85,10:90,12:85,13:90
FarRight|Turanism|H|0:80,1:80,2:75,3:75,8:85,9:55,10:90,12:85,13:80,15:85
ThirdPosition|Participationism|H|1:60,4:35,5:40,6:35,8:50
Libertarianism|Network Statism|C|0:5,1:20,4:85,5:90,11:3,13:10,14:5
Anarchism|Anarcho-Transhumanism|C|0:5,7:25,8:3,10:15,11:2`.split('\n');
const E={H:'Historical',C:'Contemporary',Cl:'Classical'};
const out=L.map(l=>{const[g,name,era,ov]=l.split('|');const v=[...G[g]];ov&&ov.split(',').forEach(p=>{const[a,x]=p.split(':');v[+a]=+x});
 return{id:name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,''),name,group:g,era:E[era],vector:v}});
const seen=new Set();out.forEach(o=>{if(seen.has(o.id)){console.error('dup',o.id);process.exit(1)}seen.add(o.id)});
fs.writeFileSync('data/ideologies.json',JSON.stringify(out));console.log(out.length,'ideologies');
