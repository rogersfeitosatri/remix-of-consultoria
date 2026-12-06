const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('public/intra.html','utf8');
class El{constructor(value=''){this.children=[];this.dataset={};this.value=value;this.default=value;this.textContent=''} append(e){if(e.p)e.p.children=e.p.children.filter(x=>x!==e);e.p=this;this.children.push(e)} get parentElement(){return this.p} replaceChildren(){this.children=[]} setAttribute(k,v){(this.attrs??={})[k]=v} removeAttribute(k){if(this.attrs)delete this.attrs[k]} focus(){} remove(){this.p.children=this.p.children.filter(e=>e!==this)} get valueAsNumber(){return this.value===''?NaN:Number(this.value)} set valueAsNumber(x){this.value=String(x)} all(){return [this,...this.children.flatMap(x=>x.all())]} text(){return this.textContent+' '+this.children.map(c=>c.text()).join(' ')}}
const els={}; for(const m of html.matchAll(/id="([\w-]+)"/g))els[m[1]]=new El();
for(const [k,v] of Object.entries({intensity:'leve',sweat:'normal',sensitivity:'nenhuma',adult:'nao',evening:'sim',trained:'nao',qty:'1',sources:'nao'}))els[k].default=els[k].value=v;
els.product.reset=()=>{for(const k of ['name','qty','cho','caf','na','sources'])els[k].value=els[k].default;};
const doc={getElementById:id=>els[id]??els.stock.all().find(e=>e.id===id),createElement:()=>new El(),querySelector:s=>els.stock.all().find(e=>e.dataset.count===s.match(/"([^"]+)"/)?.[1])};
vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1],{document:doc,window:{scrollTo(){}},Event});
function clearPlan(){
 for(const root of [els.stock,els.extraStock])for(const row of [...root.children])row.children.find(e=>e.textContent==='Remover').onclick();
 Object.assign(els.capsChoice,{value:''});els.capsChoice.onchange();
 for(const k of ['weight','pre','fluid','sweat','sensitivity','adult','evening'])els[k].value=els[k].default;
 els.suggest.onclick();
}
function fixtureWithGel(){
 clearPlan();
 els.example.onclick();
 add(['Gel de teste',25,100,0],4);
}
els.example.onclick();
assert.equal(els.km.value,'20');assert.equal(els.min.value,'02:00');
assert.equal(els.stock.children.length,0);
assert.match(els.gelSummary.text(),/No plano · 0 géis/);

fixtureWithGel();assert.match(els.metrics.text(),/37,5 g\/h.*Dentro da faixa/);assert.match(els.metrics.text(),/150 mg\/h/);assert.equal(els.steps.children.length,3);console.log(els.steps.text());
let field=doc.querySelector('[data-count="g1"]');field.value='1';field.oninput();assert.match(els.metrics.text(),/Abaixo da faixa/);
Object.assign(els.name,{value:'Cafeinado'});Object.assign(els.cho,{value:'25'});Object.assign(els.caf,{value:'100'});Object.assign(els.na,{value:'60'});els.product.onsubmit({preventDefault(){},currentTarget:els.product});els.km.value='20';els.min.value='02:00';
field=doc.querySelector('[data-count="g2"]');field.value='1';field.oninput();assert.match(els.notice.text(),/Reduza os géis com cafeína/);assert.match(els.steps.text(),/Ajuste/);
fixtureWithGel();els.min.value='00:45';els.session.oninput();assert.match(els.metrics.text(),/Sem meta obrigatória/);assert.equal(els.steps.all().filter(e=>e.className==='step').length,0);
fixtureWithGel();for (const bad of ['', '120', '02:60','2:05','00:14','10:01']){els.min.value=bad;els.session.oninput();assert.equal(els.metrics.children.length,0);assert.match(els.notice.text(),/hh:mm/);}
els.min.value='02:15';els.session.oninput();assert.match(els.metrics.text(),/33,3 g\/h/);
fixtureWithGel();
els.pre.value='350';els.session.oninput();
assert.match(els.notice.text(),/acima do teto do simulador/);
assert.match(els.steps.text(),/Sequência só de carboidrato/);
assert.match(els.metrics.text(),/37,5 g\/h/);
assert.match(els.metrics.text(),/Sem cafeína sugerida no intra/);
for(const [id,value] of Object.entries({adult:'sim',weight:'75',evening:'nao',intensity:'moderado',sensitivity:'normal'}))els[id].value=value;
els.session.oninput();
assert.match(els.notice.text(),/acima do teto do simulador/);
els.pre.value='201';els.session.oninput();assert.match(els.notice.text(),/acima do teto do simulador/);
els.pre.value='200';els.session.oninput();assert.doesNotMatch(els.notice.text(),/acima do teto do simulador/);
els.pre.value='401';els.session.oninput();assert.match(els.notice.text(),/acima do teto do simulador/);
els.pre.value='-1';els.session.oninput();assert.match(els.notice.text(),/Revise a cafeína/);
fixtureWithGel();assert.equal(els.steps.children.length,3);
assert.match(html,/id="min"[^>]*required/);
assert.match(html,/href="https:\/\/app.zonanutri.com\/triade">Conhecer a Tríade do Longão/);console.log('OK: exemplo, estoque manual, cafeína bloqueada, sessão curta e CTA.');
const products={
 c30:['Integralmedica VO2 C30 Neutro',31,106,0],
 c30caf:['Integralmedica VO2 C30 Chocolate',31,106,85],
 action:['Essential Carbo Action Cacau CAF',27,250,80],
 hydra:['Probiótica 25 PRO Hidra Melancia',25,295,0],
 x40:['Xtratus Neutro 40 g',40,300,0],
 x40caf:['Xtratus CAF 40 g',40,300,150],
};
els.session.reset=()=>{for(const k of ['km','min','weight','pre','fluid','advancedTarget','intensity','sweat','sensitivity','adult','evening','trained'])els[k].value=els[k].default;};
els.product.reset=()=>{for(const k of ['name','qty','cho','caf','na','sources'])els[k].value=els[k].default;};
const out=[];
function set(data){for(const [k,v] of Object.entries(data))els[k].value=String(v);els.session.oninput();}
function start(time,mod='moderado',adv='',options={}){
 clearPlan();
 set({km:25,min:time,intensity:mod,trained:adv?'advanced':'nao',advancedTarget:adv,...options});
}
function add([name,cho,na,caf],qty,source='sim'){
 set({name,cho,na,caf,qty,sources:source});
 els.product.onsubmit({preventDefault(){},currentTarget:els.product});
}
function use(name,qty){
 const row=els.stock.children.find(x=>x.text().includes(name));
 const e=row.all().find(x=>x.dataset.count);e.value=String(qty);e.oninput();
}
const times=()=>els.steps.children.filter(e=>e.className==='step').map(x=>Number(x.children[0].textContent.split(' ')[0]));
function check(label,f){f();out.push(label);}
check('45 min, gel não obrigatório',()=>{start('00:45');add(products.c30,2);assert.equal(times().length,0);assert.match(els.metrics.text(),/Sem meta obrigatória/);});
check('1h30, C30: 2 × 31 = 41,3 g/h; 141,3 mg sódio/h',()=>{start('01:30');add(products.c30,4);assert.match(els.metrics.text(),/41,3 g\/h/);assert.match(els.metrics.text(),/141,3 mg\/h/);assert.deepEqual(times(),[30,60]);});
check('2h, 4 × Probiótica: 50 g/h, 590 mg de sódio/h',()=>{start('02:00');add(products.hydra,5);assert.match(els.metrics.text(),/50 g\/h/);assert.match(els.metrics.text(),/590 mg\/h/);assert.deepEqual(times(),[30,50,70,90]);});
check('2h30 exatas: faixa avançada indisponível',()=>{start('02:30','moderado',120);add(products.x40,9);assert.match(els.notice.text(),/só se aplica acima de 02:30/);});
check('3h leve: faixa avançada indisponível',()=>{start('03:00','leve',120);add(products.x40,9);assert.match(els.notice.text(),/moderado ou intenso/);});
check('3h sem treino intestinal: faixa de 30–60 g/h',()=>{start('03:00');add(products.x40,9);assert.match(els.metrics.text(),/30–60 g\/h/);assert.equal(times().length,3);});
check('3h a 120 g/h: 9 × Xtratus 40, pico móvel 120 g, 900 mg de sódio/h',()=>{start('03:00','moderado',120,{sweat:'alta'});add(products.x40,9);assert.match(els.metrics.text(),/120 g\/h.*Dentro da faixa/);assert.match(els.metrics.text(),/900 mg\/h/);assert.match(els.steps.text(),/60 min: 120 g/);assert.deepEqual(times(),[10,30,50,70,90,110,130,150,170]);});
check('3h a 100 g/h: 7 × 40 tem média 93,3 mas não cabe sem pico; não libera',()=>{start('03:00','moderado',100);add(products.x40,9);assert.match(els.metrics.text(),/93,3 g\/h.*sequência precisa de ajuste/);assert.equal(times().length,0);});
check('3h a 100 g/h: 9 × 31 tem média e pico de 93; sequência válida',()=>{start('03:00','moderado',100);add(products.c30,12);assert.match(els.metrics.text(),/93 g\/h.*Dentro da faixa/);assert.equal(times().length,9);});
check('3h com 11 C30: 113,7 g/h na média, mas pico acima de 120; omite sequência',()=>{start('03:00','moderado',120);add(products.c30,12);use(products.c30[0],11);assert.match(els.metrics.text(),/113,7 g\/h.*sequência precisa de ajuste/);assert.match(els.notice.text(),/carboidrato demais em 60 minutos/);assert.equal(times().length,0);use(products.c30[0],12);assert.match(els.metrics.text(),/124 g\/h.*Acima da faixa/);});
check('3h avançado: não libera mais de 60 g/h com fontes desconhecidas',()=>{start('03:00','moderado',120);add(products.x40,9,'nao');use(products.x40[0],7);assert.match(els.notice.text(),/confirme múltiplas fontes/);assert.equal(times().length,0);});
check('3h: 100 mg pré + Xtratus 150 mg bloqueia; estoque não adiciona cafeína sozinho',()=>{start('03:00','moderado',100,{sensitivity:'normal',weight:75,pre:100,evening:'nao',adult:'sim'});add(products.x40,9);add(products.x40caf,1);assert.match(els.metrics.text(),/Cafeína no intra\s+0 mg/);use(products.x40caf[0],1);assert.match(els.notice.text(),/Reduza os géis com cafeína/);assert.equal(times().length,0);});
check('2h: mistura duas marcas e agenda só um C30 cafeinado dentro da janela',()=>{start('02:00','moderado','',{sensitivity:'normal',weight:75,pre:0,evening:'nao',adult:'sim'});add(products.hydra,3);add(products.c30caf,2);add(products.action,1);use(products.hydra[0],2);use(products.c30caf[0],1);assert.match(els.metrics.text(),/40,5 g\/h/);assert.match(els.metrics.text(),/85 mg/);assert.match(els.steps.text(),/60 min\s+Integralmedica VO2 C30 Chocolate/);assert.equal(times().length,3);use(products.action[0],1);assert.equal(times().length,0);});
check('Rótulo parcial: sódio não informado não vira zero; cafeína desconhecida barra os horários',()=>{start('02:00');add(['Gel sem valor de sódio',25,'',0],4);assert.match(els.metrics.text(),/Sódio nos géis\s+—/);assert.equal(times().length,4);add(['Gel sem valor de cafeína',25,100,''],1);use('Gel sem valor de cafeína',1);assert.match(els.notice.text(),/Confirme a cafeína/);assert.equal(times().length,0);});
console.log('Matriz de testes do navegador simulado:',out.length,'casos\n'+out.join('\n'));
function rowButtons(){return els.brandOptions.children.map(row=>row.children[0]);}
function buscar(txt){els.catalogSearch.value=txt;els.catalogSearch.oninput();const choices=rowButtons();if(choices.length===1&&els.catalogActive.hidden)choices[0].onclick();}
function incluir(q){
 if(els.catalogActive.hidden&&rowButtons().length===1)rowButtons()[0].onclick();
 let current=Number(els.catalogQty.textContent);
 for(let i=current;i<q;i++)els.catalogAdd.onclick();
 for(let i=current;i>q;i--)els.catalogMinus.onclick();
}
start('02:00');buscar('probiotica melancia');
assert.equal(els.catalogChoice.children.length,2);
assert.match(els.catalogLabel.text(),/25 g carbo · 295 mg sódio · 0 mg cafeína/);
incluir(4);assert.equal(els.catalogQty.textContent,'4');assert.match(els.metrics.text(),/50 g\/h/);
assert.deepEqual(times(),[30,50,70,90]);
incluir(2);assert.equal(els.catalogQty.textContent,'2');
assert.equal(els.stock.children.length,1);assert.match(els.stock.text(),/2 disponíveis/);
assert.match(els.metrics.text(),/25 g\/h.*Abaixo/);
buscar('VO₂ chocolate');assert.match(els.catalogLabel.text(),/31 g carbo · 106 mg sódio · 85 mg cafeína/);
buscar('vo2 caramelo salgado');assert.match(els.catalogLabel.text(),/32 g carbo · 106 mg sódio · 85 mg cafeína/);
buscar('essential cacau sem cafeina');assert.match(els.catalogLabel.text(),/250 mg sódio · 0 mg cafeína/);
buscar('essential cacau com cafeina');assert.match(els.catalogLabel.text(),/250 mg sódio · 80 mg cafeína/);
buscar('inexistente');assert.match(els.catalogStatus.textContent,/Adicionar pelo rótulo/);
assert.equal(els.catalogAdd.disabled,true);
add(['Personalizado pelo rótulo',22,80,0],2);assert.match(els.stock.text(),/Personalizado pelo rótulo/);
start('03:00','moderado',120);buscar('Xtratus neutro');incluir(9);
assert.match(els.metrics.text(),/120 g\/h.*Dentro da faixa/);assert.equal(times().length,9);
buscar('');assert.ok(els.catalogChoice.children.length>=14);
console.log('Catálogo: busca sem acento/VO₂, rótulo por sabor, estoque sem duplicar, inclusão manual e faixa avançada aprovados.');
function selecionarExtra(id,qty){els.extraChoice.value=id;els.extraChoice.onchange();els.extraQty.value=String(qty);els.electrolytes.onsubmit({preventDefault(){}});}
start('02:00');
els.brands.children.find(e=>e.textContent==='Integralmédica').onclick();
assert.equal(els.brandOptions.children.length,4);
const choc=rowButtons().find(e=>e.text().includes('Chocolate'));choc.onclick();
assert.match(els.catalogLabel.text(),/31 g carbo · 106 mg sódio · 85 mg cafeína/);
els.brands.children.find(e=>e.textContent==='Probiótica').onclick();assert.equal(els.brandOptions.children.length,1);
incluir(4);assert.match(els.metrics.text(),/50 g\/h/);
selecionarExtra('liquidz-jabuticaba-5g',250);
assert.match(els.extraDetail.text(),/1 sachê em 500 mL/);
assert.match(els.metrics.text(),/Carboidrato no intra\s+50,2 g\/h/);
assert.match(els.metrics.text(),/Sódio no intra\s+676,8 mg\/h/);
selecionarExtra('saltstick-caps-original',1);
assert.match(els.metrics.text(),/Sódio no intra\s+784,3 mg\/h/);
assert.equal(times().length,4);
selecionarExtra('liquidz-jabuticaba-5g',500);
assert.equal(els.extraStock.children.length,2);
assert.match(els.metrics.text(),/Sódio no intra\s+871 mg\/h/);
els.extraStock.children[0].children[1].onclick();assert.match(els.metrics.text(),/Sódio no intra\s+697,5 mg\/h/);
start('02:00','moderado','',{sensitivity:'normal',weight:75,pre:30,evening:'nao',adult:'sim'});
els.capsChoice.value='max-200';els.capsChoice.onchange();
add(products.hydra,3);add(products.c30caf,2);use(products.hydra[0],2);use(products.c30caf[0],1);
assert.match(els.notice.text(),/230 mg.*acima do teto do simulador/);assert.equal(times().length,0);
els.capsChoice.value='';els.capsChoice.onchange();assert.equal(times().length,3);
start('03:00','moderado',120);
add(products.x40,9);selecionarExtra('liquidz-jabuticaba-5g',500);
use(products.x40[0],9);assert.match(els.metrics.text(),/120,2 g\/h.*Acima da faixa/);assert.equal(times().length,0);
console.log('Categorias: marca abre sabores; Liquidz fracionado, cápsula de sal, soma de cafeína e carbo da bebida passaram.');
function vis(i){for(let j=0;j<4;j++)assert.equal(els['page'+j].hidden,j!==i);}
vis(0);assert.equal(els.planCta.hidden,true);
set({km:'',min:''});els.wizardNext.onclick();vis(0);assert.match(els.wizardError.textContent,/distância/);
set({km:20,min:'02:60'});els.wizardNext.onclick();vis(0);assert.match(els.wizardError.textContent,/hh:mm/);
els.min.value='0200';els.min.oninput();assert.equal(els.min.value,'02:00');
fixtureWithGel();els.wizardNext.onclick();vis(1);
assert.equal(els.tab1.attrs['aria-current'],'step');assert.equal(els.tab3.disabled,true);
els.wizardNext.onclick();vis(2);selecionarExtra('liquidz-jabuticaba-5g',250);
els.wizardBack.onclick();vis(1);assert.match(els.stock.text(),/Gel de teste/);
els.tab2.onclick();vis(2);assert.match(els.extraStock.text(),/250 mL/);
els.wizardNext.onclick();vis(3);assert.equal(els.planCta.hidden,false);assert.match(els.planSession.textContent,/20 km · 02:00/);
assert.match(els.planExtras.text(),/LIQUIDZ Jabuticaba.*250 mL/);assert.equal(times().length,3);
els.editTrain.onclick();vis(0);set({km:21,min:'02:15'});els.tab3.onclick();vis(3);
assert.match(els.planSession.textContent,/21 km · 02:15/);assert.match(els.planExtras.text(),/250 mL/);
els.editTrain.onclick();set({min:''});els.tab3.onclick();vis(0);assert.match(els.wizardError.textContent,/hh:mm/);
console.log('Etapas: sem avançar com dados inválidos, máscara hh:mm, voltar preserva géis e extras, plano e CTA só ao final.');
els.brands.children.find(e=>e.textContent==='Todas').onclick();buscar('z2 loadup 300');
assert.match(els.catalogLabel.text(),/40 g carbo · 300 mg sódio · 0 mg cafeína/);
buscar('pace it sweet banana');assert.match(els.catalogLabel.text(),/30 g carbo · 342 mg sódio · 75 mg cafeína/);
buscar('dobro bt acerola');assert.match(els.catalogLabel.text(),/cafeína não informada/);assert.equal(els.catalogAdd.disabled,true);
buscar('forcell toranja');assert.match(els.catalogLabel.text(),/27 g carbo · sódio não informado · 0 mg cafeína/);
buscar('gu chocolate belga');assert.match(els.catalogLabel.text(),/21 g carbo · 50 mg sódio · 0 mg cafeína/);
buscar('mombora moedura inexistente');assert.match(els.catalogStatus.textContent,/Adicionar pelo rótulo/);
start('03:00','moderado',120);buscar('mombora citrus 40 carb sem cafeina');incluir(9);use('Mombora',9);
assert.equal(times().length,0);assert.match(els.notice.text(),/confirme múltiplas fontes/);
console.log('Expansão: marcas reais, variações distintas, quantidade de cafeína não publicada não vira zero, bloqueio de fontes não confirmadas no avançado.');
buscar('pace it tropical');assert.match(els.catalogLabel.text(),/30 g carbo · 242 mg sódio · 0 mg cafeína/);
buscar('gu caramelo');assert.match(els.catalogLabel.text(),/23 g carbo · 125 mg sódio · 0 mg cafeína/);
buscar('gu roctane cold brew');assert.match(els.catalogLabel.text(),/21 g carbo · 125 mg sódio · 70 mg cafeína/);
start('03:00','moderado','',{sensitivity:'normal',weight:75,pre:50,evening:'nao',adult:'sim'});
buscar('z2 freezin cola');assert.match(els.catalogLabel.text(),/25 g carbo · 300 mg sódio · 200 mg cafeína/);
incluir(1);use('Z2+',1);assert.match(els.notice.text(),/Reduza os géis com cafeína/);assert.equal(times().length,0);
buscar('gu vanilla');assert.match(els.catalogLabel.text(),/23 g carbo · 55 mg sódio · 20 mg cafeína/);
buscar('gu triberry');assert.match(els.catalogLabel.text(),/23 g carbo · 55 mg sódio · 20 mg cafeína/);
els.brands.children.find(e=>e.textContent==='Todas').onclick();
assert.equal(els.catalogChoice.children.length,100);
// The compact Géis panel reflects what the planner will use, not the whole inventory.
fixtureWithGel();els.wizardNext.onclick();
assert.equal(els.gelSummary.hidden,false);
assert.match(els.gelSummary.text(),/No plano · 3 géis.*37,5 g\/h.*Na faixa.*150 mg\/h.*Sem meta definida.*0 mg.*Sem dose sugerida/);
let rail=els.gelSummary.children[1].children;
assert.equal(rail[0].children[2].value,37.5);
assert.equal(rail[0].children[2].max,45);
let summaryQty=els.stock.all().find(e=>e.dataset.count);
summaryQty.value='1';summaryQty.oninput();
assert.match(els.gelSummary.text(),/No plano · 1 gel.*12,5 g\/h.*Abaixo/);
summaryQty.value='0';summaryQty.oninput();
assert.match(els.gelSummary.text(),/No plano · 0 géis.*0 g\/h/);
fixtureWithGel();els.pre.value='350';els.pre.oninput();
assert.match(els.gelSummary.text(),/Pré acima do limite/);
console.log('Aba Géis: medidor acompanha a quantidade usada; sódio sem alvo e teto de cafeína preservados.');

els.example.onclick();
assert.match(els.stock.text(),/Gel de teste/);
assert.equal(els.stock.children.length,1);
assert.equal(els.pre.value,'350');
assert.match(els.gelSummary.text(),/Pré acima do limite/);
console.log('Exemplo preenche só os dados do treino e preserva a seleção do atleta.');

const treinoMarkup=html.slice(html.indexOf('id="page0"'),html.indexOf('id="page1"'));
for(const id of ['sweat','sensitivity','pre','weight','evening','adult'])assert.match(treinoMarkup,new RegExp('id="'+id+'"'));
clearPlan();
set({km:20,min:'02:00',sweat:'alta',sensitivity:'normal',weight:75,pre:0,adult:'sim',evening:'nao'});
els.sensitivity.onchange();
assert.equal(els.trainCaffeine.open,true);
els.tab0.onclick();els.wizardNext.onclick();vis(1);
assert.match(els.gelSummary.text(),/Opcional · até /);
assert.match(els.gelSummary.text(),/Sem meta definida/);
assert.match(els.notice.text(),/percepção não revela a perda de sódio/);
console.log('Treino: suor e sensibilidade na etapa 1; limite de cafeína calculado antes de escolher géis.');

start('02:00','leve','',{km:20,sweat:'alta'});
add(['Gel para regressão de sódio',25,100,0],3);
assert.match(els.metrics.text(),/Sódio nos géis\s+150 mg\/h/);
selecionarExtra('liquidz-jabuticaba-5g',250);
assert.match(els.metrics.text(),/Sódio no intra\s+236,8 mg\/h/);
assert.match(els.gelSummary.text(),/Sódio\s+236,8 mg\/h/);
assert.match(els.notice.text(),/Totais incluem os complementos registrados/);
assert.match(els.notice.text(),/percepção não revela a perda de sódio/);
assert.doesNotMatch(els.notice.text(),/Total de sódio dos géis|conte o isotônico à parte/);
console.log('Sódio: géis e bebida entram uma vez só no total, sem aviso contraditório.');

// Z2 on mobile: open the controller next to the tapped gel, not below the whole list.
start('02:00','leve');
els.brands.children.find(e=>e.textContent==='Z2').onclick();
assert.equal(els.catalogActive.hidden,true);
const original=rowButtons().find(e=>e.text().includes('Original · 100 mg sódio'));
const alt=rowButtons().find(e=>e.text().includes('Original · 300 mg sódio'));
original.onclick();
assert.equal(els.catalogActive.parentElement,original.parentElement);
assert.equal(original.attrs['aria-expanded'],'true');
assert.equal(els.catalogQty.textContent,'0');
assert.equal(els.catalogMinus.disabled,true);
els.catalogAdd.onclick();els.catalogAdd.onclick();
assert.equal(els.catalogQty.textContent,'2');assert.match(original.text(),/×2/);
assert.match(els.gelSummary.text(),/No plano · 2 géis.*40 g\/h/);
alt.onclick();
assert.equal(els.catalogActive.parentElement,alt.parentElement);
assert.equal(original.attrs['aria-expanded'],'false');
assert.equal(els.catalogQty.textContent,'0');
original.onclick();els.catalogMinus.onclick();
assert.match(els.gelSummary.text(),/No plano · 1 gel.*20 g\/h/);
els.catalogMinus.onclick();assert.equal(els.stock.children.length,0);
assert.match(els.gelSummary.text(),/No plano · 0 géis/);
original.onclick();assert.equal(els.catalogActive.hidden,true);
assert.match(html,/\.gel-name\{[^}]*font-size:\.73rem[^}]*min-height:44px/);
console.log('Catálogo compacto: controles no gel tocado, remoção até zero e resumo atualizado.');

// Identical flavors must still be recognizable before opening their labels.
els.brands.children.find(e=>e.textContent==='Essential Nutrition').onclick();
const cacau=rowButtons().filter(e=>e.text().includes('Cacau'));
assert.equal(cacau.length,2);
assert.equal(cacau.filter(e=>e.text().includes('sem cafeína')).length,1);
assert.equal(cacau.filter(e=>e.text().includes('80 mg de cafeína')).length,1);

// Catalog +/- is an explicit choice: never silently exclude the second gel from totals.
start('01:30','leve','',{km:15});
els.brands.children.find(e=>e.textContent==='Z2').onclick();
const z2first=rowButtons().find(e=>e.text().includes('Original · 100 mg sódio'));
const z2second=rowButtons().find(e=>e.text().includes('Original · 300 mg sódio'));
z2first.onclick();els.catalogAdd.onclick();
assert.match(els.gelSummary.text(),/No plano · 1 gel.*26,7 g\/h.*66,7 mg\/h/);
els.catalogAdd.onclick();
assert.match(els.gelSummary.text(),/No plano · 2 géis.*53,3 g\/h.*Acima.*133,3 mg\/h/);
assert.equal(times().length,0);
els.catalogMinus.onclick();
z2second.onclick();els.catalogAdd.onclick();
assert.match(els.gelSummary.text(),/No plano · 2 géis.*53,3 g\/h.*266,7 mg\/h/);
els.catalogMinus.onclick();
assert.match(els.gelSummary.text(),/No plano · 1 gel.*26,7 g\/h.*66,7 mg\/h/);
console.log('Segundo gel igual ou de outro tipo soma imediatamente, inclusive acima da meta.');
els.brands.children.find(e=>e.textContent==='Todas').onclick();
buscar('pace it cappuccino');els.catalogAdd.onclick();
assert.match(els.gelSummary.text(),/No plano · 2 géis.*46,7 g\/h.*266,7 mg\/h.*150 mg.*Acima do limite/);
assert.equal(times().length,0);
assert.match(els.notice.text(),/Reduza os géis com cafeína/);
els.suggest.onclick();
assert.doesNotMatch(els.gelSummary.text(),/150 mg.*Acima do limite/);

start('01:30','leve');
els.brands.children.find(e=>e.textContent==='Z2').onclick();
const z2Used=rowButtons().find(e=>e.text().includes('Original · 100 mg sódio'));
z2Used.onclick();incluir(3);use('100 mg sódio',1);
els.catalogMinus.onclick();
assert.equal(els.catalogQty.textContent,'2');
assert.match(els.gelSummary.text(),/No plano · 1 gel.*26,7 g\/h/);
els.catalogAdd.onclick();
assert.equal(els.catalogQty.textContent,'3');
assert.match(els.gelSummary.text(),/No plano · 2 géis.*53,3 g\/h/);
console.log('Usar: reduzir estoque não aumenta o total, e adicionar soma só uma unidade.');
