// type|name|wiki-slug (nation: iso or slug)|era(H/C)|base ideology id|overrides. Vector = base ideology vector + overrides. Values are editorial estimates; review before release.
import fs from 'fs';
const I=Object.fromEntries(JSON.parse(fs.readFileSync('data/ideologies.json')).map(i=>[i.id,i.vector]));
const FAM={soc:['social-democracy',''],nsd:['nordic-social-democracy',''],chr:['christian-democracy',''],lib:['social-liberalism',''],lbr:['classical-liberalism','0:30'],grn:['green-politics',''],lft:['democratic-socialism',''],com:['marxism-leninism','1:55,2:55,12:40'],con:['fiscal-conservatism',''],gau:['gaullism',''],nat:['national-conservatism',''],pop:['right-wing-populism',''],agr:['agrarianism',''],reg:['civic-republicanism','0:8,13:40'],cen:['radical-centrism',''],mag:['populist-centrism',''],min:['radical-centrism','0:10,10:25'],pir:['progressive-liberalism','2:10,3:15,11:25'],lpop:['democratic-socialism','1:35,13:55']};
const X=fs.readFileSync('scripts/data/extra.txt','utf8').trim().split('\n');
const PT=fs.readFileSync('scripts/data/parties.txt','utf8').trim().split('\n').map(l=>{const[cc,f,n,w,o]=l.split('|');return `party|${n}|${w||n.replace(/ /g,'_')}|C|@${f}|${o||''}|${cc}`});
const L0=`figure|Aristotle||H|civic-republicanism|1:55,4:60,5:55,8:70
figure|Thomas Hobbes||H|monarchism|2:75,3:70
figure|John Locke||H|classical-liberalism|
figure|Jean-Jacques Rousseau||H|civic-republicanism|1:20
figure|Niccolò Machiavelli||H|civic-republicanism|1:60,3:65,12:70
figure|Immanuel Kant||H|liberal-internationalism|
figure|Thomas Jefferson||H|classical-liberalism|0:25
figure|Edmund Burke||H|burkean-conservatism|
figure|Karl Marx||H|left-communism|
figure|Rosa Luxemburg||H|luxemburgism|
figure|Vladimir Lenin||H|marxism-leninism|
figure|Leon Trotsky||H|trotskyism|
figure|Joseph Stalin||H|stalinism|
figure|Mao Zedong||H|maoism|
figure|Antonio Gramsci||H|left-communism|
figure|Che Guevara||H|maoism|0:50,15:75
figure|Mikhail Bakunin||H|anarcho-communism|
figure|Pierre-Joseph Proudhon||H|mutualism|
figure|Max Stirner||H|individualist-anarchism|
figure|Nestor Makhno||H|platformism|
figure|Otto von Bismarck||H|national-conservatism|1:70,3:70,4:60,6:55,8:70
figure|Winston Churchill||H|one-nation-conservatism|12:75,13:70,15:65
figure|Charles de Gaulle||H|gaullism|
figure|Franklin D. Roosevelt||H|social-liberalism|5:35,12:65,15:70
figure|John Maynard Keynes||H|social-liberalism|
figure|Willy Brandt||H|social-democracy|12:30,15:25
figure|Simón Bolívar||H|civic-republicanism|0:80,1:50,13:75,15:70
figure|Mustafa Kemal Atatürk||H|technocracy|0:85,1:65,8:30,9:10,13:80
figure|Benito Mussolini||H|fascism|
figure|Adolf Hitler||H|nazism|
figure|Julius Evola||H|traditionalism|
figure|Mahatma Gandhi||H|mutualism|7:80,8:55,9:50,12:2
figure|Ruhollah Khomeini||H|integralism|1:85,13:90
figure|Henry George||H|georgism|
figure|Friedrich Hayek||H|classical-liberalism|
figure|Ludwig von Mises||H|classical-liberalism|
figure|Murray Rothbard||H|anarcho-capitalism|
figure|Ayn Rand||H|objectivism|
figure|Margaret Thatcher||C|neoliberalism|8:65,12:70,13:70,15:60
figure|Ronald Reagan||C|fiscal-conservatism|8:70,12:80,15:70
figure|Deng Xiaoping||C|technocracy|0:85,1:80,2:80,4:40,5:40,7:15,13:70
figure|Lee Kuan Yew||C|technocracy|1:75,2:75,3:70,4:65,5:60,10:55,14:30
figure|Nelson Mandela||C|social-democracy|0:60,1:15,10:10,12:30
figure|Angela Merkel||C|christian-democracy|
nation|Switzerland|CH|C|civic-republicanism|0:5,1:10,2:35,4:75,5:75
nation|Sweden|SE|C|nordic-social-democracy|
nation|Denmark|DK|C|nordic-social-democracy|10:65,13:55
nation|Germany|DE|C|christian-democracy|0:25,1:25,3:15,5:45,13:40
nation|United Kingdom|GB|C|one-nation-conservatism|1:35,3:30,9:35,12:55,15:55
nation|France|FR|C|social-liberalism|0:80,2:50,9:10,13:60,14:45
nation|United States|US|C|classical-liberalism|2:55,4:75,5:65,6:65,8:55,9:35,12:70,13:65,15:70
nation|Singapore|SG|C|technocracy|1:75,2:75,3:70,4:65,5:60,10:55,14:30
nation|Japan|JP|C|fiscal-conservatism|0:70,1:30,2:45,12:40,13:60,14:50
nation|India|IN|C|radical-centrism|0:30,4:55,5:50,8:65,9:55,10:55,13:75,14:65
nation|Brazil|BR|C|radical-centrism|0:30,1:35,4:55,8:60,9:50
nation|China|CN|C|technocracy|0:85,1:85,2:90,3:85,4:45,5:45,9:10,12:60,13:85
nation|Russia|RU|C|national-conservatism|1:85,2:80,3:85,12:85,15:65
nation|North Korea|KP|C|stalinism|8:70,10:90,13:98
nation|Cuba|CU|C|marxism-leninism|
nation|Iran|IR|C|integralism|1:80,12:70,13:85,15:55
nation|Saudi Arabia|SA|C|monarchism|2:80,9:95
nation|Israel|IL|C|national-conservatism|9:65,10:70,12:90
nation|Turkey|TR|C|national-conservatism|1:65,3:65,9:65
nation|Hungary|HU|C|national-conservatism|1:60,3:60,10:85,13:90,14:70
nation|Weimar Republic|Weimar_Republic|H|social-democracy|1:30,3:35,8:60
nation|Roman Republic|Roman_Republic|H|civic-republicanism|1:60,3:50,9:55,12:90,15:90
nation|Republic of Venice|Republic_of_Venice|H|civic-republicanism|1:70,4:75,5:70,12:70,14:20
nation|Classical Athens|Classical_Athens|H|civic-republicanism|1:15,3:30,4:60,10:80,12:75
nation|Soviet Union 1924-1953|Soviet_Union|H|stalinism|
nation|Revolutionary Catalonia 1936|Revolutionary_Catalonia|H|anarcho-syndicalism|
nation|Empire of Japan|Empire_of_Japan|H|national-conservatism|1:80,9:60,12:90,13:85,15:85
nation|Qing Dynasty|Qing_dynasty|H|monarchism|0:75,10:60
nation|Ottoman Empire|Ottoman_Empire|H|monarchism|9:75,10:30,12:75
nation|Nazi Germany|Nazi_Germany|H|nazism|
party|SPD|Social_Democratic_Party_of_Germany|C|social-democracy|0:30
party|CDU/CSU|Christian_Democratic_Union_of_Germany|C|christian-democracy|0:25
party|FDP|Free_Democratic_Party_(Germany)|C|classical-liberalism|0:30
party|Alliance 90/The Greens|Alliance_90/The_Greens|C|eco-socialism|4:35,5:45,7:85
party|Die Linke|Die_Linke|C|democratic-socialism|12:25
party|Alternative for Germany|Alternative_for_Germany|C|right-wing-populism|0:30
party|Pirate Party Germany|Pirate_Party_Germany|C|progressive-liberalism|2:10,3:15,11:25
party|UK Labour Party|Labour_Party_(UK)|C|social-democracy|
party|UK Conservative Party|Conservative_Party_(UK)|C|one-nation-conservatism|
party|US Democratic Party|Democratic_Party_(United_States)|C|social-liberalism|
party|US Republican Party|Republican_Party_(United_States)|C|fiscal-conservatism|8:70,12:75
party|US Libertarian Party|Libertarian_Party_(United_States)|C|minarchism|
party|Liberal Democratic Party of Japan|Liberal_Democratic_Party_(Japan)|C|fiscal-conservatism|0:70,13:60
party|Chinese Communist Party|Chinese_Communist_Party|C|technocracy|0:85,1:85,2:90,9:10,13:85
party|National Rally|National_Rally|C|right-wing-populism|0:80,13:90
party|Fidesz|Fidesz|C|national-conservatism|1:60,10:85,13:90
party|Bharatiya Janata Party|Bharatiya_Janata_Party|C|national-conservatism|9:70,10:75
party|Bolsheviks|Bolsheviks|H|marxism-leninism|
party|CNT-FAI|Confederación_Nacional_del_Trabajo|H|anarcho-syndicalism|
figure|Plato||H|civic-republicanism|1:70,4:40
figure|Confucius||H|technocracy|1:70,3:50,8:80,12:30
figure|Cicero||H|civic-republicanism|
figure|Thomas Aquinas||H|christian-democracy|1:55,8:80,9:85
figure|Montesquieu||H|classical-liberalism|
figure|Adam Smith||H|classical-liberalism|
figure|Thomas Paine||H|classical-liberalism|0:30,1:10
figure|Alexis de Tocqueville||H|classical-liberalism|0:15,8:55
figure|John Stuart Mill||H|classical-liberalism|4:55,6:50
figure|Joseph de Maistre||H|ultramontanism|
figure|Klemens von Metternich||H|monarchism|0:70,12:60
figure|Peter Kropotkin||H|anarcho-communism|
figure|Emma Goldman||H|anarcho-communism|8:3
figure|Friedrich Engels||H|left-communism|
figure|Eduard Bernstein||H|social-democracy|
figure|Karl Kautsky||H|democratic-socialism|
figure|Napoleon Bonaparte|Napoleon|H|technocracy|1:85,3:85,12:90
figure|Abraham Lincoln||H|classical-liberalism|0:70,12:55,15:60
figure|Theodore Roosevelt||H|american-progressivism|12:75,15:75
figure|Woodrow Wilson||H|liberal-internationalism|
figure|Martin Luther King Jr.|Martin_Luther_King_Jr.|H|social-democracy|9:55,10:10,12:3
figure|Hannah Arendt||H|civic-republicanism|
figure|Carl Schmitt||H|authoritarian-conservatism|1:80,3:95
figure|Milton Friedman||H|neoliberalism|
figure|Robert Nozick||H|minarchism|
figure|John Rawls||H|rawlsian-liberalism|
figure|Murray Bookchin||H|social-ecology|
figure|Noam Chomsky||C|anarcho-syndicalism|
figure|Fidel Castro||H|marxism-leninism|
figure|Ho Chi Minh||H|marxism-leninism|13:90
figure|Jawaharlal Nehru||H|social-democracy|0:70,7:20,13:60
figure|Gamal Abdel Nasser||H|nasserism|
figure|Francisco Franco||H|francoism|
figure|António de Oliveira Salazar|António_de_Oliveira_Salazar|H|salazarism|
figure|Juan Perón|Juan_Perón|H|peronism|
figure|Augusto Pinochet||H|neoliberalism|1:90,2:90,3:90,12:85
figure|Mikhail Gorbachev||H|social-democracy|0:60,13:30
figure|Václav Havel|Václav_Havel|H|civic-republicanism|
figure|Vladimir Putin||C|national-conservatism|1:85,2:80,3:85,12:85,15:65
figure|Xi Jinping||C|socialism-with-chinese-characteristics|1:90,2:95
figure|Narendra Modi||C|national-conservatism|9:70,10:75,13:80
figure|Recep Tayyip Erdoğan|Recep_Tayyip_Erdoğan|C|national-conservatism|1:70,3:70,9:65
figure|Viktor Orbán|Viktor_Orbán|C|national-conservatism|1:65,10:85,13:90
figure|Emmanuel Macron||C|social-liberalism|0:80,4:65,5:65
figure|Donald Trump||C|right-wing-populism|3:60
figure|Bernie Sanders||C|democratic-socialism|
figure|Jeremy Corbyn||C|democratic-socialism|12:20
figure|Javier Milei||C|minarchism|4:95,8:70,9:55,10:60
nation|Canada|CA|C|social-liberalism|0:10,10:25
nation|Australia|AU|C|social-liberalism|10:45,12:55
nation|Netherlands|NL|C|social-market-economy|0:30,10:35
nation|Norway|NO|C|nordic-social-democracy|13:45
nation|Italy|IT|C|christian-democracy|0:55,8:60,9:50
nation|Spain|ES|C|social-democracy|0:35,8:40
nation|Poland|PL|C|national-conservatism|9:70,10:75
nation|South Korea|KR|C|developmentalism|8:55,12:70,13:60
nation|Taiwan|TW|C|social-liberalism|0:60,12:70,13:70
nation|Mexico|MX|C|radical-centrism|0:40,8:55,9:35
nation|Argentina|AR|C|peronism|1:40,3:40,6:45
nation|South Africa|ZA|C|social-democracy|0:55,1:25,10:20
nation|Egypt|EG|C|authoritarian-conservatism|9:70,13:75
nation|Nigeria|NG|C|radical-centrism|0:25,9:70,8:75
nation|Indonesia|ID|C|radical-centrism|0:60,8:65,9:70,13:70
nation|Vietnam|VN|C|socialism-with-chinese-characteristics|13:80
nation|Venezuela|VE|C|marxism-leninism|1:70,3:80,13:85
nation|Ukraine|UA|C|liberal-nationalism|1:45,12:80,13:80,15:30
nation|Pakistan|PK|C|authoritarian-conservatism|9:80,12:80
nation|Roman Empire|Roman_Empire|H|absolute-monarchism|9:60,12:95,15:95
nation|Byzantine Empire|Byzantine_Empire|H|absolute-monarchism|9:90,12:75
nation|Mongol Empire|Mongol_Empire|H|absolute-monarchism|9:40,10:30,12:98,15:98
nation|Sparta|Sparta|H|authoritarian-conservatism|1:70,4:40,6:20,12:98
nation|Paris Commune|Paris_Commune|H|libertarian-socialism|0:10,12:30
nation|Free Territory of Ukraine|Free_Territory|H|platformism|
nation|Tokugawa Shogunate|Tokugawa_shogunate|H|authoritarian-conservatism|0:30,13:95,14:95,15:2
nation|Habsburg Monarchy|Habsburg_monarchy|H|legitimism|9:80,10:30
nation|British Empire|British_Empire|H|liberal-nationalism|12:85,14:30,15:95
nation|Francoist Spain|Francoist_Spain|H|francoism|
nation|Pinochet's Chile|Military_dictatorship_of_Chile|H|neoliberalism|1:90,2:90,3:90
nation|Yugoslavia|Socialist_Federal_Republic_of_Yugoslavia|H|titoism|
nation|East Germany|East_Germany|H|marxism-leninism|2:95,13:60
nation|Kingdom of France|Kingdom_of_France|H|absolute-monarchism|9:85
party|Communist Party of the Soviet Union||H|stalinism|1:80,2:80
party|Nazi Party||H|nazism|
party|National Fascist Party||H|fascism|
party|Mensheviks||H|democratic-socialism|0:60,1:25
party|Black Panther Party||H|maoism|0:30,10:5,12:55
party|Labour Party of Sweden|Swedish_Social_Democratic_Party|C|nordic-social-democracy|
party|Syriza||C|democratic-socialism|0:60
party|Podemos|Podemos_(Spanish_political_party)|C|democratic-socialism|0:40
party|La France Insoumise||C|democratic-socialism|0:75,13:70
party|Renaissance|Renaissance_(French_political_party)|C|social-liberalism|0:80,4:65
party|Liberal Democrats|Liberal_Democrats_(UK)|C|social-liberalism|
party|Green Party of England and Wales||C|green-politics|
party|Scottish National Party||C|social-democracy|0:10,13:40
party|Sinn Féin|Sinn_Féin|C|democratic-socialism|13:60
party|Five Star Movement||C|radical-centrism|1:20,3:25
party|Brothers of Italy||C|national-conservatism|10:85,13:90
party|Vox|Vox_(political_party)|C|national-conservatism|0:90,10:90
party|Law and Justice||C|national-conservatism|9:80,10:80
party|Likud||C|national-conservatism|4:70,5:65,12:90
party|Justice and Development Party|Justice_and_Development_Party_(Turkey)|C|national-conservatism|1:70,9:65
party|United Russia||C|national-conservatism|1:85,2:80,3:85
party|African National Congress||C|social-democracy|0:55,10:20
party|Indian National Congress||C|social-liberalism|0:40,4:40,10:30
party|Workers' Party of Brazil|Workers'_Party_(Brazil)|C|democratic-socialism|0:40
party|Kuomintang||C|liberal-conservatism|0:70,12:60,13:75
party|Justicialist Party||C|peronism|
party|Conservative Party of Canada||C|fiscal-conservatism|0:15,8:65
party|Liberal Party of Canada||C|social-liberalism|0:10,10:20
party|Workers' Party of Korea|Workers'_Party_of_Korea|C|juche|
party|Green Party of the United States||C|green-politics|
party|Falange Española||H|falangism|`.split('\n');
const EU=fs.readFileSync('scripts/data/eu.txt','utf8').trim().split('\n');
const MORE=fs.readFileSync('scripts/data/more.txt','utf8').trim().split('\n');
const L=[...L0,...X,...PT,...EU,...MORE];
const out=[],ids=new Set(),err=[];
for(const l of L){let[type,name,w,era,base,ov0,cc]=l.split('|');let ov=ov0;if(base[0]==='@'){const f=FAM[base.slice(1)];if(!f){err.push('fam '+base);continue}base=f[0];ov=[f[1],ov0].filter(Boolean).join(',')}
 const v=[...(I[base]||(err.push('base '+base+' for '+name),[]))];
 ov&&ov.split(',').forEach(p=>{const[a,x]=p.split(':');v[+a]=+x});
 const id=name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 if(ids.has(id))err.push('dup '+id);ids.add(id);
 const e={id,name,type,era:era==='H'?'Historical':'Contemporary',base,vector:v};
 if(cc)e.cc=cc;if(type==='nation'&&/^[A-Z]{2}$/.test(w))e.iso=w;else e.wiki=w||name.replace(/ /g,'_');
 out.push(e)}
const CC={'SPD':'DE','CDU/CSU':'DE','FDP':'DE','Alliance 90/The Greens':'DE','Die Linke':'DE','Alternative for Germany':'DE','Pirate Party Germany':'DE','National Rally':'FR','Renaissance':'FR','La France Insoumise':'FR','Fidesz':'HU','Syriza':'GR','Podemos':'ES','Vox':'ES','Law and Justice':'PL','Brothers of Italy':'IT','Five Star Movement':'IT','Sinn Féin':'IE','Labour Party of Sweden':'SE'};
out.forEach(e=>{if(e.type==='party'&&!e.cc&&CC[e.name])e.cc=CC[e.name]});
for(const l of fs.readFileSync('scripts/data/verified.txt','utf8').split('\n').filter(x=>x&&x[0]!=='#')){const[cc,date,src,no]=l.split('|');const N=(no||'').split(';');
 out.filter(e=>e.type==='party'&&e.cc===cc).forEach(e=>{e.verified=date;e.verifiedSource=src;e.inParliament=!N.includes(e.name)});
 N.filter(n=>n&&!out.some(e=>e.name===n&&e.cc===cc)).forEach(n=>err.push('verified.txt: unknown party '+n))}
if(err.length){console.error(err);process.exit(1)}
fs.writeFileSync('data/entities.json',JSON.stringify(out));
const c={};out.forEach(e=>c[e.type]=(c[e.type]||0)+1);console.log(c);
